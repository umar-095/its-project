const QUIZ_CONCEPTS = [
    'variables',
    'loops',
    'arrays',
    'pointers',
    'functions',
    'oop',
    'recursion',
    'strings',
    'conditions',
    'memory',
    'general',
];

const CONCEPT_ALIASES = [
    ['variables', ['variable', 'data type', 'input', 'output']],
    ['loops', ['loop', 'for loop', 'while loop', 'iteration']],
    ['arrays', ['array', 'vector', 'list']],
    ['pointers', ['pointer', 'reference']],
    ['functions', ['function', 'parameter', 'return value']],
    ['oop', ['oop', 'object oriented', 'class', 'object', 'inheritance', 'polymorphism']],
    ['recursion', ['recursion', 'recursive']],
    ['strings', ['string', 'text']],
    ['conditions', ['condition', 'if statement', 'switch']],
    ['memory', ['memory', 'dynamic allocation', 'heap', 'stack']],
];

function inferConcept(value, topic) {
    const candidate = String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const exact = candidate.replace(/\s+/g, '_');
    if (QUIZ_CONCEPTS.includes(exact)) return exact;

    const topicText = `${candidate} ${String(topic || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ')}`;
    const matched = CONCEPT_ALIASES.find(([, aliases]) =>
        aliases.some((alias) => topicText.includes(alias))
    );
    return matched ? matched[0] : 'general';
}

function normalizeGeneratedQuestions(questions, { topic, difficulty, count }) {
    if (!Array.isArray(questions) || questions.length !== count) return null;

    const normalized = [];
    for (const question of questions) {
        if (!question || typeof question !== 'object') return null;
        const text = typeof question.text === 'string' ? question.text.trim() : '';
        const options = Array.isArray(question.options)
            ? question.options.map((option) => String(option || '').trim())
            : [];
        if (!text || text.length > 1000 || options.length !== 4 ||
            options.some((option) => !option) ||
            new Set(options.map((option) => option.toLowerCase())).size !== 4) {
            return null;
        }

        const rawCorrectAnswer = String(question.correctAnswer || '').trim();
        const correctAnswer = options.find((option) =>
            option.toLowerCase() === rawCorrectAnswer.toLowerCase()
        );
        if (!correctAnswer) return null;

        normalized.push({
            text,
            options,
            correctAnswer,
            concept: inferConcept(question.concept, topic),
            difficulty,
        });
    }

    return normalized;
}

module.exports = { normalizeGeneratedQuestions };
