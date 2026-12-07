const mongoose = require('mongoose');

const explanationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true,
        default: null,
    },
    attemptId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Attempt',
        index: true,
        default: null,
    },
    questionId: {
        type: String,
        default: '',
        index: true,
    },
    cacheKey: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    questionText: {
        type: String,
        default: '',
    },
    selectedOption: {
        type: String,
        default: '',
    },
    correctAnswer: {
        type: String,
        default: '',
    },
    isCorrect: {
        type: Boolean,
        default: false,
    },
    concept: {
        type: String,
        default: 'General',
    },
    difficulty: {
        type: String,
        default: 'Intermediate',
    },
    options: [{ type: String }],
    reasoningChain: [{
        step: Number,
        content: String,
    }],
    relatedConcepts: [{
        concept: String,
        explanation: String,
    }],
    commonMistakes: [{ type: String }],
    proTips: [{ type: String }],
    relatedPractice: [{
        question: String,
        options: [String],
        correctAnswer: String,
        explanation: String,
    }],
    source: {
        type: String,
        default: 'gemini',
    },
    model: { type: String },
    generatedAt: {
        type: Date,
        default: Date.now,
    },
    hitCount: {
        type: Number,
        default: 0,
    },
    lastAccessedAt: { type: Date },
});

explanationSchema.index({ userId: 1, attemptId: 1, questionId: 1 }, { unique: true, sparse: true });

const Explanation = mongoose.model('Explanation', explanationSchema);

module.exports = Explanation;