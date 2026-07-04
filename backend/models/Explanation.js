const mongoose = require('mongoose');

const explanationSchema = new mongoose.Schema({
    attemptId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Attempt',
        required: [true, 'Attempt ID is required']
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
    },
    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, 'Question ID is required']
    },
    questionText: {
        type: String,
        required: true
    },
    concept: {
        type: String,
        required: true
    },
    studentBadge: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        required: true
    },
    generatedText: {
        type: String,
        required: [true, 'Explanation text is required']
    },
    modelConfidence: {
        type: Number,
        min: 0,
        max: 1,
        default: null
    },
    isFallback: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Explanation = mongoose.model('Explanation', explanationSchema);

module.exports = Explanation;