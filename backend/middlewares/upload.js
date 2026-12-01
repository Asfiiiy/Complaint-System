const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];

// Magic bytes signatures for true file validation
const MAGIC_BYTES = {
    'image/jpeg': [Buffer.from([0xFF, 0xD8, 0xFF])],
    'image/png': [Buffer.from([0x89, 0x50, 0x4E, 0x47])],
    'image/gif': [Buffer.from('GIF87a'), Buffer.from('GIF89a')],
    'image/webp': [Buffer.from('RIFF')], // RIFF....WEBP
    'application/pdf': [Buffer.from('%PDF')]
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname).toLowerCase());
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    fileFilter: (req, file, cb) => {
        if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only JPG, PNG, GIF, WebP, and PDF allowed.'), false);
        }
    }
});

/**
 * Middleware to validate uploaded files using magic bytes after multer saves them.
 * This catches renamed malicious files (e.g., .exe renamed to .png).
 */
const validateFileMagicBytes = async (req, res, next) => {
    const files = req.files || (req.file ? [req.file] : []);
    if (files.length === 0) return next();

    try {
        for (const file of files) {
            const filePath = file.path;
            const fd = fs.openSync(filePath, 'r');
            const buffer = Buffer.alloc(8);
            fs.readSync(fd, buffer, 0, 8, 0);
            fs.closeSync(fd);

            const expectedSignatures = MAGIC_BYTES[file.mimetype];
            if (!expectedSignatures) {
                // Unknown MIME — delete file and reject
                fs.unlinkSync(filePath);
                return res.status(400).json({ success: false, error: `Unsupported file type: ${file.mimetype}` });
            }

            const isValid = expectedSignatures.some(sig => {
                // For WEBP, also check bytes 8-11 for 'WEBP' string
                if (file.mimetype === 'image/webp') {
                    const webpCheck = Buffer.alloc(4);
                    const fd2 = fs.openSync(filePath, 'r');
                    fs.readSync(fd2, webpCheck, 0, 4, 8);
                    fs.closeSync(fd2);
                    return buffer.subarray(0, sig.length).equals(sig) && webpCheck.toString() === 'WEBP';
                }
                return buffer.subarray(0, sig.length).equals(sig);
            });

            if (!isValid) {
                // File content doesn't match declared MIME — delete and reject
                fs.unlinkSync(filePath);
                return res.status(400).json({
                    success: false,
                    error: 'File content does not match its type. The file may be corrupted or disguised.'
                });
            }
        }
        next();
    } catch (error) {
        console.error('Magic bytes validation error:', error);
        next(error);
    }
};

module.exports = { upload, validateFileMagicBytes };
