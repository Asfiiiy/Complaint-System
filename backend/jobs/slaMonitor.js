const prisma = require('../config/db');

const startSLAMonitor = (io) => {
    setInterval(async () => {
        try {
            const now = new Date();

            // === CHECK 1: First Response SLA Breach ===
            const responseBreached = await prisma.complaint.findMany({
                where: {
                    status: { notIn: ['RESOLVED'] },
                    isApproved: true,
                    isEscalated: false,
                    firstResponseDeadline: { lt: now },
                    firstResponseTime: null
                }
            });

            if (responseBreached.length > 0) {
                console.log(`🚨 FIRST RESPONSE SLA BREACH: ${responseBreached.length} complaints`);
                await prisma.complaint.updateMany({
                    where: { id: { in: responseBreached.map(c => c.id) } },
                    data: { isEscalated: true }
                });
                io.emit('complaint:escalated', {
                    type: 'first_response',
                    count: responseBreached.length,
                    complaints: responseBreached.map(c => ({
                        id: c.id, trackingToken: c.trackingToken, title: c.title, reason: 'First Response SLA Breached'
                    }))
                });
            }

            // === CHECK 2: Resolution SLA Breach ===
            const resolutionBreached = await prisma.complaint.findMany({
                where: {
                    status: { notIn: ['RESOLVED'] },
                    isApproved: true,
                    isEscalated: false,
                    resolutionDeadline: { lt: now }
                }
            });

            if (resolutionBreached.length > 0) {
                console.log(`🚨 RESOLUTION SLA BREACH: ${resolutionBreached.length} complaints`);
                await prisma.complaint.updateMany({
                    where: { id: { in: resolutionBreached.map(c => c.id) } },
                    data: { isEscalated: true }
                });
                io.emit('complaint:escalated', {
                    type: 'resolution',
                    count: resolutionBreached.length,
                    complaints: resolutionBreached.map(c => ({
                        id: c.id, trackingToken: c.trackingToken, title: c.title, reason: 'Resolution SLA Breached'
                    }))
                });
            }

        } catch (error) {
            console.error("SLA Monitor Error:", error);
        }
    }, 60 * 1000); // 60 seconds
};

module.exports = startSLAMonitor;
