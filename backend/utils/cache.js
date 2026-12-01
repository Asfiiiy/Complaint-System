const { redisConnection } = require('../config/queue');

const CACHE_TTL = 60; // 60 seconds cache for complaints list

/**
 * Cache helper for Redis-backed data caching.
 * Uses the existing Redis connection from BullMQ config.
 */
const cache = {
    /**
     * Get cached data by key.
     * Returns parsed JSON or null if not found/expired.
     */
    async get(key) {
        try {
            const data = await redisConnection.get(`cache:${key}`);
            return data ? JSON.parse(data) : null;
        } catch (err) {
            console.warn('Cache GET error:', err.message);
            return null;
        }
    },

    /**
     * Set data in cache with TTL.
     */
    async set(key, value, ttl = CACHE_TTL) {
        try {
            await redisConnection.set(`cache:${key}`, JSON.stringify(value), 'EX', ttl);
        } catch (err) {
            console.warn('Cache SET error:', err.message);
        }
    },

    /**
     * Invalidate (delete) a specific cache key.
     */
    async invalidate(key) {
        try {
            await redisConnection.del(`cache:${key}`);
        } catch (err) {
            console.warn('Cache INVALIDATE error:', err.message);
        }
    },

    /**
     * Invalidate all complaint-related caches.
     * Called when a complaint is created, updated, or status-changed.
     */
    async invalidateComplaints() {
        try {
            const keys = await redisConnection.keys('cache:complaints:*');
            if (keys.length > 0) {
                await redisConnection.del(...keys);
            }
            // Also invalidate stats
            await redisConnection.del('cache:stats');
        } catch (err) {
            console.warn('Cache INVALIDATE_ALL error:', err.message);
        }
    }
};

module.exports = cache;
