const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10,
    message: { success: false, error: 'Too many login attempts. Try again in 15 minutes.' }
});

const complaintSubmitLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5,
    message: { success: false, error: 'Too many complaints submitted. Please wait 1 hour.' }
});

const provideInfoLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { success: false, error: 'Too many submissions. Please wait.' }
});

module.exports = { loginLimiter, complaintSubmitLimiter, provideInfoLimiter };
