const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    console.error('FATAL: JWT_SECRET not set in .env');
    process.exit(1);
}

const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized — login required' });
    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch {
        return res.status(403).json({ success: false, error: 'Invalid or expired token' });
    }
};

const masterOnly = (req, res, next) => {
    if (req.user?.role !== 'MASTER') return res.status(403).json({ success: false, error: 'Master Admin only' });
    next();
};

module.exports = { authMiddleware, masterOnly, JWT_SECRET };
