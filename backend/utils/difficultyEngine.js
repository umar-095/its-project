// ============================================
// Difficulty Engine - Adaptive Learning Algorithm
// ============================================

/**
 * Adjusts the difficulty of the next question based on
 * the student's current cumulative score and progress.
 * 
 * @param {number} currentScore - Current score percentage (0-100)
 * @param {number} questionsAnswered - Number of questions answered so far
 * @returns {string} Next difficulty level
 */
function adjustDifficulty(currentScore, questionsAnswered) {
    // First 3 questions are always medium difficulty
    // This ensures a fair starting point for all students
    if (questionsAnswered < 3) {
        return 'Intermediate';
    }

    // After 3 questions, adapt based on performance
    if (currentScore >= 80) {
        return 'Advanced';
    } else if (currentScore >= 50) {
        return 'Intermediate';
    } else {
        return 'Beginner';
    }
}

/**
 * Assigns a proficiency badge based on the recent quiz average.
 * 
 * @param {number} averageScore - Average score percentage (0-100)
 * @returns {string} Badge level
 */
function assignBadge(averageScore) {
    if (averageScore >= 80) {
        return 'Advanced';
    } else if (averageScore >= 50) {
        return 'Intermediate';
    } else {
        return 'Beginner';
    }
}

function calculateRecentAverage(scores) {
    const recentScores = scores.slice(0, 5).filter(score => Number.isFinite(score) && score >= 0 && score <= 100);
    if (recentScores.length === 0) return null;
    return Math.round(recentScores.reduce((total, score) => total + score, 0) / recentScores.length);
}

/**
 * Gets badge rank number for comparison.
 * Used to check if a new badge is better than the current one.
 * 
 * @param {string} badge - Badge name
 * @returns {number} Badge rank (1-3)
 */
function getBadgeRank(badge) {
    const ranks = {
        'Beginner': 1,
        'Intermediate': 2,
        'Advanced': 3
    };
    return ranks[badge] || 0;
}

/**
 * Determines if a student should level up their badge.
 * 
 * @param {string} currentBadge - Student's current badge
 * @param {string} newBadge - Badge earned in latest quiz
 * @returns {boolean} True if new badge is higher rank
 */
function shouldLevelUp(currentBadge, newBadge) {
    return getBadgeRank(newBadge) > getBadgeRank(currentBadge);
}

module.exports = {
    adjustDifficulty,
    assignBadge,
    calculateRecentAverage,
    getBadgeRank,
    shouldLevelUp
};