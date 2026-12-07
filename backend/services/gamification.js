const achievementDefinitions = [
    { id: 'first-quiz', title: 'First Steps', desc: 'Complete your first quiz', icon: '🌱' },
    { id: 'five-quizzes', title: 'Knowledge Seeker', desc: 'Complete 5 quizzes', icon: '📚' },
    { id: 'perfect-score', title: 'Perfect Score', desc: 'Score 100% on a quiz', icon: '🏆' },
];

function getGamificationStats(attempts) {
    const chronologicalAttempts = [...attempts].sort(
        (a, b) => new Date(a.completedAt) - new Date(b.completedAt)
    );
    const firstAttemptDate = chronologicalAttempts[0]?.completedAt || null;
    const fiveQuizDate = chronologicalAttempts[4]?.completedAt || null;
    const perfectAttempt = chronologicalAttempts.find(attempt => attempt.score === 100);
    const milestones = {
        'first-quiz': firstAttemptDate,
        'five-quizzes': fiveQuizDate,
        'perfect-score': perfectAttempt?.completedAt || null,
    };

    const achievements = achievementDefinitions.map(achievement => ({
        ...achievement,
        unlocked: Boolean(milestones[achievement.id]),
        unlockedAt: milestones[achievement.id],
    }));
    return {
        achievements,
        unlockedAchievements: achievements.filter(achievement => achievement.unlocked).length,
        totalAchievements: achievements.length,
        learningTimeSeconds: chronologicalAttempts.reduce(
            (total, attempt) => total + (Number(attempt.timeTaken) || 0),
            0
        ),
    };
}

module.exports = { getGamificationStats };
