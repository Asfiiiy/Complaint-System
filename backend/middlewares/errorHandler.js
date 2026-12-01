const multer = require('multer');

const errorHandler = (err, req, res, next) => {
    // Check if the error is from Multer or our custom fileFilter
    if (err instanceof multer.MulterError || (err.message && err.message.includes('Invalid file type'))) {
        return res.status(400).json({ success: false, error: err.message });
    }

    console.error('Unhandled Error:', err.stack || err);
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error' });
};

module.exports = errorHandler;
