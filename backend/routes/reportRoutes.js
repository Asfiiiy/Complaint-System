const express = require('express');
const prisma = require('../config/db');

const router = express.Router();

router.get('/statistics', async (req, res) => {
    try {
        const breaches = await prisma.complaint.groupBy({
            by: ['department'],
            where: { isEscalated: true },
            _count: { id: true }
        });

        const deptMap = {
            TUTORS: 'Tutors', FINANCE: 'Finance', SUPPORT: 'Support', ADMISSIONS: 'Admissions'
        };

        const staffList = await prisma.staff.findMany({
            include: {
                assignedComplaints: {
                    where: { rating: { not: null } },
                    select: { rating: true }
                }
            }
        });

        const enrichedStaffRatings = staffList
            .filter(s => s.assignedComplaints.length > 0)
            .map(s => {
                const ratings = s.assignedComplaints.map(c => c.rating);
                const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
                return {
                    name: s.name, department: deptMap[s.department] || s.department || 'General',
                    avgRating: avg, totalRatings: ratings.length
                };
            })
            .sort((a, b) => b.avgRating - a.avgRating);

        res.json({ success: true, breaches, staffRatings: enrichedStaffRatings });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to fetch stats" });
    }
});

router.get('/export', async (req, res) => {
    try {
        const complaints = await prisma.complaint.findMany({
            include: { assignedTo: true },
            orderBy: { createdAt: 'desc' }
        });

        const headers = ['ID', 'Token', 'Title', 'Status', 'Category', 'Priority', 'Assigned To', 'Rating', 'Created At'];
        const rows = complaints.map(c => [
            c.id, c.trackingToken, `"${c.title.replace(/"/g, '""')}"`, c.status,
            c.category, c.priority, c.assignedTo?.name || 'Unassigned', c.rating || 'N/A', c.createdAt.toISOString()
        ]);

        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="complaints_export.csv"');
        res.send(csvContent);
    } catch (error) {
        res.status(500).send("Failed to export data");
    }
});

module.exports = router;
