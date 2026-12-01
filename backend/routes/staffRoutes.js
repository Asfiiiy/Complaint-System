const express = require('express');
const crypto = require('crypto');
const prisma = require('../config/db');
const { authMiddleware } = require('../middlewares/auth');
const { validate, createStaffSchema } = require('../utils/validators');

const router = express.Router();

router.get('/staff', authMiddleware, async (req, res) => {
    console.log("👉 GET /api/staff HIT");
    try {
        const staff = await prisma.staff.findMany();
        console.log(`✅ Staff pulled: ${staff.length} records`);
        res.json({ success: true, data: staff });
    } catch (error) {
        console.error("❌ Staff Fetch Error Stack:", error.stack);
        res.status(500).json({ success: false, error: "Failed to fetch staff", details: error.message });
    }
});

router.post('/staff', authMiddleware, validate(createStaffSchema), async (req, res) => {
    const { name, email, department, role } = req.body;
    try {
        const existing = await prisma.staff.findUnique({ where: { email } });
        if (existing) {
            return res.status(400).json({ success: false, message: "Email already exists" });
        }

        const rawPassword = 'Password123';
        const salt = crypto.randomBytes(16).toString('hex');
        const hash = crypto.pbkdf2Sync(rawPassword, salt, 1000, 64, 'sha512').toString('hex');
        const storedPassword = `${salt}:${hash}`;

        const newStaff = await prisma.staff.create({
            data: {
                name, email, department, role: role || 'STAFF', password: storedPassword
            }
        });

        res.status(201).json({ success: true, data: newStaff, generatedPassword: rawPassword });
    } catch (error) {
        console.error("Create Staff Error:", error);
        res.status(500).json({ success: false, error: "Failed to create staff" });
    }
});

router.delete('/staff/:id', authMiddleware, async (req, res) => {
    const staffId = req.params.id;
    try {
        await prisma.complaint.updateMany({ where: { staffId: staffId }, data: { staffId: null } });
        await prisma.note.deleteMany({ where: { staffId: staffId } });
        await prisma.staff.delete({ where: { id: staffId } });
        res.json({ success: true, message: "Staff deleted" });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to delete staff: " + error.message });
    }
});

router.get('/staff-ratings', authMiddleware, async (req, res) => {
    try {
        const staffList = await prisma.staff.findMany({
            include: {
                assignedComplaints: {
                    where: { rating: { not: null } },
                    select: { rating: true, status: true }
                }
            }
        });

        const ratings = staffList
            .map(s => {
                const ratedComplaints = s.assignedComplaints.filter(c => c.rating != null);
                if (ratedComplaints.length === 0) return null;
                const avg = ratedComplaints.reduce((sum, c) => sum + c.rating, 0) / ratedComplaints.length;
                return {
                    id: s.id, name: s.name, department: s.department,
                    averageRating: Math.round(avg * 10) / 10,
                    totalRatings: ratedComplaints.length,
                    closedCount: s.assignedComplaints.filter(c => c.status === 'CLOSED').length
                };
            })
            .filter(Boolean)
            .sort((a, b) => b.averageRating - a.averageRating);

        res.json({ success: true, data: ratings });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to fetch ratings' });
    }
});

module.exports = router;
