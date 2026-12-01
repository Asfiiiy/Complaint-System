const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { loginLimiter } = require('../middlewares/rateLimiters');
const { JWT_SECRET } = require('../middlewares/auth');
const { validate, loginSchema } = require('../utils/validators');

const router = express.Router();

router.post('/login', loginLimiter, validate(loginSchema), async (req, res) => {
    const { email, password } = req.body;

    try {
        const staff = await prisma.staff.findUnique({ where: { email } });
        if (!staff) return res.status(401).json({ success: false, message: 'Invalid Credentials' });

        const [salt, key] = staff.password.split(':');
        const derivedKey = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
        if (key !== derivedKey) return res.status(401).json({ success: false, message: 'Invalid Password' });

        const token = jwt.sign({
            id: staff.id,
            role: staff.role,
            name: staff.name,
            email: staff.email,
            department: staff.department
        }, JWT_SECRET, { expiresIn: '8h' });

        res.json({
            success: true,
            token,
            user: { id: staff.id, name: staff.name, email: staff.email, role: staff.role, department: staff.department }
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ success: false, error: 'Login failed' });
    }
});

module.exports = router;
