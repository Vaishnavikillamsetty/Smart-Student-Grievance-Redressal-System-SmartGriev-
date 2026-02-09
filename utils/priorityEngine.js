/**
 * SMART PRIORITY ASSIGNMENT ENGINE
 * Rule-based intelligence for automatic priority and deadline assignment
 */

// High priority keywords - Safety critical issues
const HIGH_PRIORITY_KEYWORDS = [
    'harassment', 'safety', 'threat', 'abuse', 'danger',
    'assault', 'violence', 'emergency', 'urgent', 'critical'
];

// Medium priority keywords - Academic issues
const MEDIUM_PRIORITY_KEYWORDS = [
    'exam', 'marks', 'attendance', 'result', 'grade',
    'test', 'assignment', 'evaluation', 'score'
];

/**
 * Analyze grievance description and assign priority
 * @param {string} description - Grievance description
 * @returns {object} - { priority, deadline, deadlineDays }
 */
function assignPriority(description) {
    const lowerDesc = description.toLowerCase();

    // Check for HIGH priority keywords
    for (let keyword of HIGH_PRIORITY_KEYWORDS) {
        if (lowerDesc.includes(keyword)) {
            return {
                priority: 'HIGH',
                deadlineDays: 2,
                deadline: calculateDeadline(2),
                reason: `Contains critical keyword: "${keyword}"`
            };
        }
    }

    // Check for MEDIUM priority keywords
    for (let keyword of MEDIUM_PRIORITY_KEYWORDS) {
        if (lowerDesc.includes(keyword)) {
            return {
                priority: 'MEDIUM',
                deadlineDays: 4,
                deadline: calculateDeadline(4),
                reason: `Contains academic keyword: "${keyword}"`
            };
        }
    }

    // Default to LOW priority
    return {
        priority: 'LOW',
        deadlineDays: 6,
        deadline: calculateDeadline(6),
        reason: 'Standard grievance'
    };
}

/**
 * Calculate deadline timestamp from current date
 * @param {number} days - Number of days to add
 * @returns {Date} - Deadline date
 */
function calculateDeadline(days) {
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + days);
    return deadline;
}

/**
 * Check if grievance is overdue
 * @param {Date} deadline - Deadline date
 * @param {string} status - Current status
 * @returns {boolean} - True if overdue
 */
function isOverdue(deadline, status) {
    if (status === 'RESOLVED') return false;
    return new Date() > new Date(deadline);
}

/**
 * Get escalation level based on how overdue the grievance is
 * @param {Date} deadline - Deadline date
 * @returns {string} - Escalation level
 */
function getEscalationLevel(deadline) {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const daysOverdue = Math.floor((now - deadlineDate) / (1000 * 60 * 60 * 24));

    if (daysOverdue > 4) return 'Principal';
    if (daysOverdue > 2) return 'HOD';
    return 'Department';
}

module.exports = {
    assignPriority,
    isOverdue,
    getEscalationLevel,
    calculateDeadline
};
