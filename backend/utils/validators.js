const { z } = require('zod');

// ─── Auth Schemas ─────────────────────────────────
const loginSchema = z.object({
    email: z.string().email('Invalid email format').max(255),
    password: z.string().min(1, 'Password is required').max(255)
});

// ─── Complaint Schemas ────────────────────────────
const createComplaintSchema = z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title too long (max 200 chars)').trim(),
    description: z.string().min(1, 'Description is required').max(3000, 'Description too long (max 3000 chars)').trim(),
    category: z.string().min(1, 'Category is required').trim(),
    subCategory: z.string().optional().default(''),
    learnerEmail: z.string().email('Invalid email format').max(255).trim().transform(v => v.toLowerCase()),
    learnerName: z.string().min(1, 'Learner name is required').max(200).trim(),
    learnerId: z.string().max(100).optional().default(''),
    courseName: z.string().max(200).optional().default('')
});

const updateComplaintSchema = z.object({
    status: z.enum(['PENDING', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'RESOLVED_PENDING', 'CLOSED', 'REOPENED']).optional(),
    resolutionNote: z.string().max(5000).optional(),
    department: z.string().max(100).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional()
});

const reopenSchema = z.object({
    reason: z.string().min(1, 'Reopen reason is required').max(2000).trim()
});

const requestInfoSchema = z.object({
    message: z.string().min(1, 'Message is required').max(5000).trim()
});

const provideInfoSchema = z.object({
    message: z.string().max(5000).optional().default('')
});

const ratingSchema = z.object({
    rating: z.coerce.number().int().min(1, 'Rating must be between 1 and 5').max(5, 'Rating must be between 1 and 5'),
    feedbackComment: z.string().max(2000).optional().default('')
});

const approveSchema = z.object({
    department: z.string().max(100).optional()
});

const noteSchema = z.object({
    content: z.string().min(1, 'Note content is required').max(5000),
    staffId: z.string().min(1, 'Staff ID is required')
});

const assignSchema = z.object({
    staffId: z.string().min(1, 'Staff ID is required')
});

// ─── Staff Schemas ────────────────────────────────
const createStaffSchema = z.object({
    name: z.string().min(1, 'Name is required').max(200).trim(),
    email: z.string().email('Invalid email format').max(255),
    department: z.string().min(1, 'Department is required').max(100),
    role: z.enum(['STAFF', 'ADMIN', 'MASTER']).optional().default('STAFF')
});

// ─── Validation Middleware ────────────────────────
const validate = (schema) => (req, res, next) => {
    try {
        req.body = schema.parse(req.body);
        next();
    } catch (error) {
        if (error instanceof z.ZodError) {
            const messages = error.errors.map(e => e.message).join(', ');
            return res.status(400).json({ success: false, error: messages });
        }
        next(error);
    }
};

module.exports = {
    loginSchema, createComplaintSchema, updateComplaintSchema,
    reopenSchema, requestInfoSchema, provideInfoSchema,
    ratingSchema, approveSchema, noteSchema, assignSchema,
    createStaffSchema, validate
};
