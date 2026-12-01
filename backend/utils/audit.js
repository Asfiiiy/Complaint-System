const prisma = require('../config/db');

const logAudit = async (complaintId, action, details, actorId = null) => {
    try {
        await prisma.auditLog.create({
            data: { complaintId, action, details, actorId }
        });
    } catch (err) {
        console.error("Failed to log audit:", err);
    }
};

module.exports = { logAudit };
