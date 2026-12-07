const Attempt = require('../models/Attempt');

const RECENT_ATTEMPT_LIMIT = 5;
const TOPIC_TERMS = {
    variables: ['variable', 'variables', 'data type'],
    loops: ['loop', 'loops', 'iteration', 'for loop', 'while loop'],
    arrays: ['array', 'arrays', 'vector', 'list'],
    pointers: ['pointer', 'pointers', 'reference', 'address'],
    functions: ['function', 'functions', 'parameter', 'return value'],
    oop: ['oop', 'object oriented', 'class', 'classes', 'object', 'objects', 'inheritance', 'polymorphism'],
    recursion: ['recursion', 'recursive'],
    strings: ['string', 'strings', 'text'],
    conditions: ['condition', 'conditions', 'if statement', 'switch'],
    memory: ['memory', 'dynamic allocation', 'heap', 'stack'],
};

function buildLearnerSnapshot(attempts = []) {
    const topicMap = new Map();
    const scores = [];

    attempts.forEach((attempt) => {
        if (Number.isFinite(attempt.score)) scores.push(attempt.score);

        (attempt.responses || []).forEach((response) => {
            const concept = String(response.concept || 'General').trim() || 'General';
            const current = topicMap.get(concept) || { concept, correct: 0, total: 0 };
            current.total += 1;
            if (response.isCorrect) current.correct += 1;
            topicMap.set(concept, current);
        });
    });

    const topicPerformance = Array.from(topicMap.values())
        .map((topic) => ({
            ...topic,
            accuracy: Math.round((topic.correct / topic.total) * 100),
        }))
        .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);

    const snapshot = {
        attemptCount: scores.length,
        recentAverage: scores.length
            ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
            : null,
        topicPerformance,
    };

    snapshot.learningContext = formatLearnerContext(snapshot);
    return snapshot;
}

function formatLearnerContext(snapshot) {
    if (!snapshot.attemptCount) {
        return 'No completed quiz attempts are available yet. Do not assume a skill level; answer the learner’s question directly.';
    }

    const weakTopics = snapshot.topicPerformance
        .filter((topic) => topic.total >= 2 && topic.accuracy < 70)
        .slice(0, 3)
        .map((topic) => `${topic.concept}: ${topic.accuracy}% across ${topic.total} answers`);
    const strongTopics = snapshot.topicPerformance
        .filter((topic) => topic.total >= 2 && topic.accuracy >= 80)
        .slice(-3)
        .map((topic) => `${topic.concept}: ${topic.accuracy}% across ${topic.total} answers`);

    const details = [
        `Based on ${snapshot.attemptCount} recent quiz attempt(s), the average score is ${snapshot.recentAverage}%.`,
    ];
    if (weakTopics.length) details.push(`Topics to reinforce: ${weakTopics.join('; ')}.`);
    if (strongTopics.length) details.push(`Topics showing strength: ${strongTopics.join('; ')}.`);
    details.push('Use this evidence only to choose relevant examples and review topics; do not infer learning style or claim a fixed skill level.');
    return details.join(' ');
}

async function getLearnerSnapshot(userId) {
    const attempts = await Attempt.find({ userId })
        .sort({ completedAt: -1 })
        .limit(RECENT_ATTEMPT_LIMIT)
        .select('score responses.concept responses.isCorrect')
        .lean();

    return buildLearnerSnapshot(attempts);
}

function selectQuizDifficulty(topic, snapshot) {
    const normalizedTopic = String(topic || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const matchingTopics = snapshot.topicPerformance.filter((item) => {
        const normalizedConcept = item.concept.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        const terms = TOPIC_TERMS[normalizedConcept.replace(/\s+/g, '_')] || [normalizedConcept];
        const paddedTopic = ` ${normalizedTopic} `;
        return normalizedTopic && (
            normalizedConcept.includes(normalizedTopic) ||
            normalizedTopic.includes(normalizedConcept) ||
            terms.some((term) => paddedTopic.includes(` ${term} `))
        );
    });
    const matchingTotal = matchingTopics.reduce((sum, item) => sum + item.total, 0);
    const accuracy = matchingTotal
        ? Math.round(matchingTopics.reduce((sum, item) => sum + item.correct, 0) / matchingTotal * 100)
        : snapshot.recentAverage;

    if (accuracy === null) return 'Intermediate';
    if (accuracy < 50) return 'Beginner';
    if (accuracy < 80) return 'Intermediate';
    return 'Advanced';
}

module.exports = {
    RECENT_ATTEMPT_LIMIT,
    buildLearnerSnapshot,
    getLearnerSnapshot,
    selectQuizDifficulty,
};
