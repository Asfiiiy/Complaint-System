const ROUTING_RULES = {
    "General Query / Feedback": {
        dept: "SUPPORT",
        priority: "LOW",
        firstResponseHours: 48,
        resolutionDays: 7,
        escalationTriggerHours: 7 * 24
    },
    "Admission & Enrollment Issues": {
        dept: "ADMISSIONS",
        priority: "MEDIUM",
        firstResponseHours: 24,
        resolutionDays: 5,
        escalationTriggerHours: 5 * 24
    },
    "LMS Portal & Technical Issues": {
        dept: "SUPPORT",
        priority: "HIGH",
        firstResponseHours: 24,
        resolutionDays: 3,
        escalationTriggerHours: 3 * 24
    },
    "Course & Academic Issues": {
        dept: "TUTORS",
        priority: "MEDIUM",
        firstResponseHours: 24,
        resolutionDays: 5,
        escalationTriggerHours: 5 * 24
    },
    "Tutor / Faculty Issues": {
        dept: "TUTORS",
        priority: "MEDIUM",
        firstResponseHours: 24,
        resolutionDays: 5,
        escalationTriggerHours: 5 * 24
    },
    "Assignment & Assessment Issues": {
        dept: "TUTORS",
        priority: "HIGH",
        firstResponseHours: 24,
        resolutionDays: 3,
        escalationTriggerHours: 3 * 24
    },
    "Payment & Accounts Issues": {
        dept: "FINANCE",
        priority: "CRITICAL",
        firstResponseHours: 24,
        resolutionDays: 2,
        escalationTriggerHours: 48
    },
    "Certificate & Results Issues": {
        dept: "REGISTRAR",
        priority: "CRITICAL",
        firstResponseHours: 24,
        resolutionDays: 2,
        escalationTriggerHours: 48
    },
    "Customer Support Experience": {
        dept: "SUPPORT",
        priority: "LOW",
        firstResponseHours: 48,
        resolutionDays: 7,
        escalationTriggerHours: 7 * 24
    },
    "General & Other Issues": {
        dept: "SUPPORT",
        priority: "LOW",
        firstResponseHours: 48,
        resolutionDays: 7,
        escalationTriggerHours: 7 * 24
    }
};

const enrichWithSLA = (complaint) => {
    if (!complaint) return null;
    const now = new Date();
    const slaStatus = {
        responseStatus: 'on_time',
        resolutionStatus: 'on_time',
        responseTimeRemaining: null,
        resolutionTimeRemaining: null
    };

    if (complaint.firstResponseDeadline && !complaint.firstResponseTime) {
        const responseMs = new Date(complaint.firstResponseDeadline).getTime() - now.getTime();
        slaStatus.responseTimeRemaining = Math.floor(responseMs / 1000 / 60 / 60);

        if (responseMs < 0) {
            slaStatus.responseStatus = 'breached';
        } else if (responseMs < 24 * 60 * 60 * 1000) {
            slaStatus.responseStatus = 'approaching';
        }
    } else if (complaint.firstResponseTime) {
        slaStatus.responseStatus = 'completed';
    }

    if (complaint.resolutionDeadline && complaint.status !== 'RESOLVED') {
        const resolutionMs = new Date(complaint.resolutionDeadline).getTime() - now.getTime();
        slaStatus.resolutionTimeRemaining = Math.floor(resolutionMs / 1000 / 60 / 60);

        if (resolutionMs < 0) {
            slaStatus.resolutionStatus = 'breached';
        } else if (resolutionMs < 48 * 60 * 60 * 1000) {
            slaStatus.resolutionStatus = 'approaching';
        }
    } else if (complaint.status === 'RESOLVED') {
        slaStatus.resolutionStatus = 'completed';
    }

    return { ...complaint, slaStatus };
};

function getSLA(category) {
    const rule = ROUTING_RULES[category] || ROUTING_RULES["General & Other Issues"];

    const now = new Date();
    const firstResponseDeadline = new Date(now);
    firstResponseDeadline.setHours(firstResponseDeadline.getHours() + rule.firstResponseHours);

    const resolutionDeadline = new Date(now);
    resolutionDeadline.setDate(resolutionDeadline.getDate() + rule.resolutionDays);

    const targetDate = resolutionDeadline;

    return {
        ...rule,
        targetDate,
        firstResponseDeadline,
        resolutionDeadline,
        escalationTriggerHours: rule.escalationTriggerHours
    };
}

module.exports = { getSLA, enrichWithSLA };
