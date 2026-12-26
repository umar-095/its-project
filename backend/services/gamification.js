const achievementDefinitions = [
    {
        id: 'first-quiz', title: 'First Steps', desc: 'Complete your first quiz', icon: '🌱',
        category: 'Getting started', tier: 'Bronze', points: 10, target: 1, metric: 'quizzes',
    },
    {
        id: 'five-quizzes', title: 'Knowledge Seeker', desc: 'Complete 5 quizzes', icon: '📚',
        category: 'Consistency', tier: 'Silver', points: 30, target: 5, metric: 'quizzes',
    },
    {
        id: 'ten-quizzes', title: 'Learning Rhythm', desc: 'Complete 10 quizzes', icon: '⚡',
        category: 'Consistency', tier: 'Gold', points: 60, target: 10, metric: 'quizzes',
    },
    {
        id: 'twenty-five-quizzes', title: 'Quiz Champion', desc: 'Complete 25 quizzes', icon: '🎖️',
        category: 'Consistency', tier: 'Platinum', points: 120, target: 25, metric: 'quizzes',
    },
    {
        id: 'perfect-score', title: 'Perfect Score', desc: 'Score 100% on a quiz', icon: '🏆',
        category: 'Mastery', tier: 'Gold', points: 50, target: 1, metric: 'perfectScores',
    },
    {
        id: 'three-perfect-scores', title: 'Flawless Focus', desc: 'Earn 3 perfect quiz scores', icon: '💎',
        category: 'Mastery', tier: 'Platinum', points: 100, target: 3, metric: 'perfectScores',
    },
    {
        id: 'one-hour-learning', title: 'Dedicated Learner', desc: 'Spend 1 hour learning through quizzes', icon: '⏳',
        category: 'Dedication', tier: 'Silver', points: 40, target: 3600, metric: 'learningSeconds',
    },
];

function getGamificationStats(attempts) {
    const chronologicalAttempts = [...attempts].sort(
        (a, b) => new Date(a.completedAt) - new Date(b.completedAt)
    );
    const firstAttemptDate = chronologicalAttempts[0]?.completedAt || null;
    const perfectAttempts = chronologicalAttempts.filter(attempt => attempt.score === 100);
    const firstPerfectAttempt = perfectAttempts[0];
    let learningTimeSeconds = 0;
    let oneHourDate = null;
    chronologicalAttempts.forEach(attempt => {
        const attemptTimeSeconds = Number(attempt.timeTaken);
        learningTimeSeconds += Number.isFinite(attemptTimeSeconds) ? Math.max(0, attemptTimeSeconds) : 0;
        if (!oneHourDate && learningTimeSeconds >= 3600) oneHourDate = attempt.completedAt;
    });

    const milestones = {
        'first-quiz': firstAttemptDate,
        'five-quizzes': chronologicalAttempts[4]?.completedAt || null,
        'ten-quizzes': chronologicalAttempts[9]?.completedAt || null,
        'twenty-five-quizzes': chronologicalAttempts[24]?.completedAt || null,
        'perfect-score': firstPerfectAttempt?.completedAt || null,
        'three-perfect-scores': perfectAttempts[2]?.completedAt || null,
        'one-hour-learning': oneHourDate,
    };

    const achievements = achievementDefinitions.map(achievement => ({
        ...achievement,
        unlocked: Boolean(milestones[achievement.id]),
        unlockedAt: milestones[achievement.id],
        current: achievement.metric === 'quizzes'
            ? chronologicalAttempts.length
            : achievement.metric === 'perfectScores'
                ? perfectAttempts.length
                : learningTimeSeconds,
    }));
    return {
        achievements,
        unlockedAchievements: achievements.filter(achievement => achievement.unlocked).length,
        totalAchievements: achievements.length,
        achievementPoints: achievements
            .filter(achievement => achievement.unlocked)
            .reduce((total, achievement) => total + achievement.points, 0),
        learningTimeSeconds,
    };
}

module.exports = { getGamificationStats };
