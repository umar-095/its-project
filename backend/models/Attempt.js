const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    questionText: {
        type: String,
        required: true
    },
    selectedOption: {
        type: String,
        required: true
    },
    options: {
        type: [String],
        default: [],
    },
    correctAnswer: {
        type: String,
        required: true
    },
    isCorrect: {
        type: Boolean,
        required: true
    },
    concept: {
        type: String,
        required: true
    },
    difficulty: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        required: true
    }
});

const attemptSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
    },
    quizId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: [true, 'Quiz ID is required']
    },
    topic: {
        type: String,
        default: 'C++ Programming'
    },
    responses: [responseSchema],
    totalQuestions: {
        type: Number,
        required: true
    },
    correctAnswers: {
        type: Number,
        required: true
    },
    score: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    badgeEarned: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        required: true
    },
    completedAt: {
        type: Date,
        default: Date.now
    },
    timeTaken: {
        type: Number,
        default: 0,
    }
});

// Index for faster queries by user
attemptSchema.index({ userId: 1, completedAt: -1 });

const Attempt = mongoose.model('Attempt', attemptSchema);

module.exports = Attempt;