const express = require('express');
const prisma = require('../config/db');
const { complaintQueue } = require('../config/queue');
const { authMiddleware } = require('../middlewares/auth');
const { complaintSubmitLimiter, provideInfoLimiter } = require('../middlewares/rateLimiters');
const { upload, validateFileMagicBytes } = require('../middlewares/upload');
const { logAudit } = require('../utils/audit');
const { getSLA, enrichWithSLA } = require('../utils/sla');
const { validate, createComplaintSchema, updateComplaintSchema, reopenSchema, requestInfoSchema, provideInfoSchema, ratingSchema, approveSchema, noteSchema, assignSchema } = require('../utils/validators');
const cache = require('../utils/cache');

const router = express.Router();

router.post('/', complaintSubmitLimiter, upload.array('attachments', 5), validateFileMagicBytes, validate(createComplaintSchema), async (req, res) => {
    // req.body is already validated and sanitized by zod
    const { title, description, category, subCategory, learnerEmail, learnerName, learnerId, courseName } = req.body;

    let attachmentUrl = null;
    if (req.files && req.files.length > 0) {
        attachmentUrl = req.files.map(file => `/uploads/${file.filename}`).join(',');
    }

    const { dept, priority, targetDate, firstResponseDeadline, resolutionDeadline, escalationTriggerHours } = getSLA(category);

    const generateUniqueToken = async () => {
        for (let i = 0; i < 5; i++) {
            const token = `ILC-${Math.floor(100000000 + Math.random() * 900000000)}`;
            const exists = await prisma.complaint.findUnique({ where: { trackingToken: token } });
            if (!exists) return token;
        }
        throw new Error('Could not generate unique token after 5 attempts');
    };

    try {
        const trackingToken = await generateUniqueToken();
        const result = await prisma.complaint.create({
            data: {
                trackingToken, title: title.trim(), description: description.trim(),
                category, subCategory, learnerEmail: learnerEmail.toLowerCase().trim(),
                learnerName: learnerName.trim(), learnerId, courseName, attachmentUrl,
                status: 'PENDING', department: dept, priority, slaTarget: targetDate,
                firstResponseDeadline, resolutionDeadline, escalationTriggerHours
            }
        });

        await complaintQueue.add('send-email', {
            learnerEmail, learnerName, title, trackingToken: result.trackingToken
        });

        await complaintQueue.add('admin-new-complaint', {
            adminEmail: process.env.ADMIN_EMAIL,
            learnerEmail, learnerName, learnerId, courseName,
            title, category, department: dept, trackingToken: result.trackingToken
        });

        const fullComplaint = await prisma.complaint.findUnique({ where: { id: result.id }, include: { assignedTo: true } });
        req.io.emit('complaint:new', enrichWithSLA(fullComplaint));

        res.status(201).json({ success: true, token: result.trackingToken });
        // Invalidate complaints cache after new complaint
        await cache.invalidateComplaints();
    } catch (error) {
        console.error("Create Error:", error);
        res.status(500).json({ success: false, error: "Database saving failed" });
    }
});

router.patch('/:id', authMiddleware, validate(updateComplaintSchema), async (req, res) => {
    let { status, resolutionNote, department, priority } = req.body;
    const userRole = req.user.role;

    if (status === 'RESOLVED' && userRole !== 'MASTER') {
        status = 'RESOLVED_PENDING';
    }

    const isClosing = status === 'RESOLVED';

    try {
        const existingComplaint = await prisma.complaint.findUnique({
            where: { id: req.params.id },
            select: { status: true, notifiedStatuses: true, learnerEmail: true, learnerName: true, title: true, trackingToken: true }
        });

        if (!existingComplaint) return res.status(404).json({ error: "Not found" });

        const updated = await prisma.complaint.update({
            where: { id: req.params.id },
            data: {
                status, department, priority, closedAt: isClosing ? new Date() : null,
                resolutionSummary: resolutionNote || undefined,
                isApproved: status === 'RESOLVED' ? true : undefined
            }
        });

        const fullUpdated = await prisma.complaint.findUnique({
            where: { id: req.params.id },
            include: {
                assignedTo: true,
                notes: { include: { author: true }, orderBy: { createdAt: 'asc' } },
                auditLogs: { include: { actor: true }, orderBy: { timestamp: 'desc' } }
            }
        });
        req.io.emit('complaint:update', enrichWithSLA(fullUpdated));

        const STATUS_ORDER = ['PENDING', 'OPEN', 'IN_PROGRESS', 'RESOLVED_PENDING', 'RESOLVED'];
        const oldIndex = STATUS_ORDER.indexOf(existingComplaint.status);
        const newIndex = STATUS_ORDER.indexOf(status);

        const alreadyNotified = existingComplaint.notifiedStatuses.includes(status);
        const isForward = newIndex > oldIndex || status === 'REOPENED';

        if ((isForward && !alreadyNotified) || status === 'RESOLVED_PENDING') {
            if (['OPEN', 'IN_PROGRESS', 'RESOLVED', 'REOPENED'].includes(status)) {
                await complaintQueue.add('status-update-notification', {
                    learnerEmail: updated.learnerEmail, learnerName: updated.learnerName,
                    newStatus: status, title: updated.title, resolutionSummary: resolutionNote,
                    trackingToken: updated.trackingToken
                });
            }
            await prisma.complaint.update({
                where: { id: req.params.id },
                data: { notifiedStatuses: { push: status } }
            });
        }

        if (existingComplaint.status !== status) {
            await logAudit(req.params.id, 'STATUS_CHANGE', `Status changed from ${existingComplaint.status} to ${status}`, null);
        }
        if (isClosing) {
            await logAudit(req.params.id, 'RESOLVED', `Complaint resolved. Note: ${resolutionNote || 'No details'}`, null);
        }

        res.json({ success: true, data: updated });
        await cache.invalidateComplaints();
    } catch (error) {
        console.error('Update Error:', error);
        res.status(500).json({ success: false, error: 'Update failed' });
    }
});

router.post('/:token/reopen', validate(reopenSchema), async (req, res) => {
    const { reason } = req.body;

    try {
        const complaint = await prisma.complaint.findUnique({
            where: { trackingToken: req.params.token },
            include: { auditLogs: { where: { action: 'REOPENED' } } }
        });
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

        if (complaint.auditLogs.length >= 3) {
            return res.status(429).json({ success: false, error: 'Maximum reopen limit reached (3). Please contact support.' });
        }

        const updated = await prisma.complaint.update({
            where: { id: complaint.id },
            data: { status: 'REOPENED', isApproved: false, closedAt: null, isEscalated: false, staffId: null }
        });

        await logAudit(complaint.id, 'REOPENED', `Student reopened complaint. Reason: ${reason.trim()}`, null);
        req.io.emit('complaint:update', enrichWithSLA(updated));
        res.json({ success: true, message: 'Complaint reopened successfully' });
    } catch (error) {
        console.error('Reopen Error:', error);
        res.status(500).json({ success: false, error: 'Reopen failed' });
    }
});

router.post('/:id/request-info', authMiddleware, validate(requestInfoSchema), async (req, res) => {
    const { message } = req.body;

    try {
        const complaint = await prisma.complaint.findUnique({ where: { id: req.params.id } });
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

        await logAudit(complaint.id, 'INFO_REQUESTED', message, null);

        await complaintQueue.add('request-info-email', {
            learnerEmail: complaint.learnerEmail, learnerName: complaint.learnerName,
            title: complaint.title, trackingToken: complaint.trackingToken, infoMessage: message
        });

        const fullComplaint = await prisma.complaint.findUnique({
            where: { id: req.params.id },
            include: {
                assignedTo: true,
                notes: { include: { author: true }, orderBy: { createdAt: 'asc' } },
                auditLogs: { include: { actor: true }, orderBy: { timestamp: 'desc' } }
            }
        });
        req.io.emit('complaint:update', enrichWithSLA(fullComplaint));

        res.json({ success: true, data: fullComplaint });
    } catch (error) {
        console.error('Request Info Error:', error);
        res.status(500).json({ success: false, error: 'Request failed' });
    }
});

router.post('/:token/provide-info', provideInfoLimiter, upload.single('attachment'), validateFileMagicBytes, validate(provideInfoSchema), async (req, res) => {
    const { message } = req.body;
    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : null;

    try {
        const complaint = await prisma.complaint.findUnique({ where: { trackingToken: req.params.token } });
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

        const details = [message ? `Text: ${message}` : null, attachmentUrl ? `Attachment: ${attachmentUrl}` : null].filter(Boolean).join(' | ');

        await logAudit(complaint.id, 'INFO_PROVIDED', details, null);

        const fullComplaint = await prisma.complaint.findUnique({
            where: { id: complaint.id },
            include: {
                assignedTo: true,
                notes: { include: { author: true }, orderBy: { createdAt: 'asc' } },
                auditLogs: { include: { actor: true }, orderBy: { timestamp: 'desc' } }
            }
        });
        req.io.emit('complaint:update', enrichWithSLA(fullComplaint));

        res.json({ success: true });
    } catch (error) {
        console.error('Provide Info Error:', error);
        res.status(500).json({ success: false, error: 'Submission failed' });
    }
});

router.post('/:token/rate', validate(ratingSchema), async (req, res) => {
    const { rating, feedbackComment } = req.body;
    try {
        const complaint = await prisma.complaint.findUnique({ where: { trackingToken: req.params.token } });
        if (!complaint) return res.status(404).json({ success: false, error: 'Complaint not found' });

        const updated = await prisma.complaint.update({
            where: { id: complaint.id },
            data: { rating: parseInt(rating), feedbackComment: feedbackComment || null, status: 'CLOSED', closedAt: new Date() }
        });

        await logAudit(complaint.id, 'STATUS_CHANGE', `Learner satisfied — closed with ${rating}⭐ rating`, null);

        try {
            await complaintQueue.add('status-update-notification', {
                learnerEmail: complaint.learnerEmail, learnerName: complaint.learnerName,
                title: complaint.title, trackingToken: complaint.trackingToken, newStatus: 'CLOSED'
            });
        } catch (qErr) {
            console.warn('⚠️ Email queue error on close:', qErr.message);
        }

        req.io.emit('complaint:update', enrichWithSLA(updated));
        res.json({ success: true, message: 'Thank you for your feedback!' });
    } catch (error) {
        console.error('Rate Error:', error);
        res.status(500).json({ success: false, error: 'Rating submission failed' });
    }
});

router.patch('/:id/approve', authMiddleware, validate(approveSchema), async (req, res) => {
    const { department } = req.body;
    try {
        const complaint = await prisma.complaint.findUnique({ where: { id: req.params.id } });
        if (!complaint) return res.status(404).json({ error: "Not found" });

        const { targetDate } = getSLA(complaint.category);

        const updated = await prisma.complaint.update({
            where: { id: req.params.id },
            data: { isApproved: true, status: 'OPEN', department: department || complaint.department, slaTarget: targetDate, isEscalated: false }
        });

        req.io.emit('complaint:update', enrichWithSLA(updated));
        await logAudit(req.params.id, 'APPROVED', `Complaint approved and assigned to ${updated.department}`, null);

        res.json({ success: true, data: updated });
    } catch (error) {
        console.error("Approval Error:", error);
        res.status(500).json({ success: false, error: "Approval failed" });
    }
});

router.get('/', authMiddleware, async (req, res) => {
    try {
        const { department, priority, status, escalated, isApproved, role, showBreached } = req.query;

        // Build a cache key from query parameters
        const cacheKey = `complaints:${JSON.stringify(req.query)}`;
        const cached = await cache.get(cacheKey);
        if (cached) {
            return res.json({ success: true, data: cached, fromCache: true });
        }

        const where = {};
        if (department) where.department = department;
        if (priority) where.priority = priority;
        if (status) where.status = status;
        if (escalated === 'true') where.isEscalated = true;
        if (isApproved !== undefined) where.isApproved = isApproved === 'true';

        if (role === 'STAFF') {
            where.isApproved = true;
            if (showBreached !== 'true') where.isEscalated = false;
        }

        const data = await prisma.complaint.findMany({
            where,
            include: {
                assignedTo: true,
                notes: { include: { author: true }, orderBy: { createdAt: 'asc' } },
                auditLogs: { include: { actor: true }, orderBy: { timestamp: 'desc' } }
            },
            orderBy: [{ isEscalated: 'desc' }, { priority: 'desc' }, { createdAt: 'desc' }]
        });

        const enrichedData = data.map(complaint => enrichWithSLA(complaint));

        // Cache the result for 60 seconds
        await cache.set(cacheKey, enrichedData);

        res.json({ success: true, data: enrichedData });
    } catch (error) {
        console.error("Fetch Error:", error);
        res.status(500).json({ success: false, error: "Fetch failed" });
    }
});

router.get('/track/:token', async (req, res) => {
    try {
        const complaint = await prisma.complaint.findUnique({
            where: { trackingToken: req.params.token },
            include: { auditLogs: { orderBy: { timestamp: 'asc' } } }
        });
        if (!complaint) return res.status(404).json({ success: false, message: "Invalid Token" });
        res.json({ success: true, data: complaint });
    } catch (error) {
        res.status(500).json({ success: false, error: "Server error" });
    }
});

router.post('/:id/assign', authMiddleware, validate(assignSchema), async (req, res) => {
    const { staffId } = req.body;
    try {
        const result = await prisma.complaint.update({
            where: { id: req.params.id },
            data: { staffId: staffId },
            include: { assignedTo: true }
        });
        if (result.assignedTo) {
            await logAudit(req.params.id, 'ASSIGNED', `Assigned to staff member: ${result.assignedTo.name}`, result.assignedTo.id);
        }
        res.json({ success: true, data: result });
        await cache.invalidateComplaints();
    } catch (error) {
        res.status(500).json({ success: false, error: "Assignment failed" });
    }
});

router.post('/:id/notes', authMiddleware, validate(noteSchema), async (req, res) => {
    const { content, staffId } = req.body;
    try {
        const note = await prisma.note.create({
            data: { content, complaintId: req.params.id, staffId: staffId },
            include: { author: true }
        });

        const complaint = await prisma.complaint.findUnique({ where: { id: req.params.id }, select: { firstResponseTime: true } });
        if (!complaint.firstResponseTime) {
            await prisma.complaint.update({ where: { id: req.params.id }, data: { firstResponseTime: new Date() } });
        }

        req.io.emit('note:new', { complaintId: req.params.id, note });
        res.json({ success: true, data: note });
    } catch (error) {
        console.error("Notes Error:", error);
        res.status(500).json({ success: false, error: "Failed to add note" });
    }
});

// ─── Full-Text Search Endpoint ────────────────────
router.get('/search', authMiddleware, async (req, res) => {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
        return res.status(400).json({ success: false, error: 'Search query must be at least 2 characters' });
    }

    try {
        const searchTerm = q.trim();
        const results = await prisma.complaint.findMany({
            where: {
                OR: [
                    { title: { contains: searchTerm, mode: 'insensitive' } },
                    { description: { contains: searchTerm, mode: 'insensitive' } },
                    { trackingToken: { contains: searchTerm, mode: 'insensitive' } },
                    { learnerName: { contains: searchTerm, mode: 'insensitive' } },
                    { learnerEmail: { contains: searchTerm, mode: 'insensitive' } }
                ]
            },
            include: { assignedTo: true },
            orderBy: { createdAt: 'desc' },
            take: 50
        });

        const enrichedResults = results.map(c => enrichWithSLA(c));
        res.json({ success: true, data: enrichedResults, count: enrichedResults.length });
    } catch (error) {
        console.error('Search Error:', error);
        res.status(500).json({ success: false, error: 'Search failed' });
    }
});

// ─── Delete Complaint (MASTER Only) ───────────────
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        // Only MASTER can delete complaints
        if (req.user.role !== 'MASTER') {
            return res.status(403).json({ success: false, error: 'Only Master Admin can delete complaints' });
        }

        const complaint = await prisma.complaint.findUnique({ where: { id: req.params.id } });
        if (!complaint) {
            return res.status(404).json({ success: false, error: 'Complaint not found' });
        }

        // Cascade delete: notes, audit logs, then complaint
        await prisma.note.deleteMany({ where: { complaintId: req.params.id } });
        await prisma.auditLog.deleteMany({ where: { complaintId: req.params.id } });
        await prisma.complaint.delete({ where: { id: req.params.id } });

        // Emit socket event for real-time removal on all clients
        req.io.emit('complaint:deleted', req.params.id);

        res.json({ success: true, message: 'Complaint deleted successfully' });
        await cache.invalidateComplaints();
    } catch (error) {
        console.error('Delete Error:', error);
        res.status(500).json({ success: false, error: 'Failed to delete complaint' });
    }
});

module.exports = router;

