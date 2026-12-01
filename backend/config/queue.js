const IORedis = require('ioredis');
const { Queue } = require('bullmq');

const redisConnection = new IORedis({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6380,
    maxRetriesPerRequest: null,
    enableOfflineQueue: false,
    connectTimeout: 2000,
    retryStrategy: (times) => {
        if (times > 3) return null;
        return Math.min(times * 100, 2000);
    }
});

redisConnection.on('error', (err) => {
    console.warn('⚠️ Redis connection error:', err.message);
});

const complaintQueue = new Queue('complaint-tasks', { connection: redisConnection });

module.exports = { redisConnection, complaintQueue };
