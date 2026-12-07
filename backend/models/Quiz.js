const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    text: {
        type: String,
        required: [true, 'Question text is required']
    },
    options: {
        type: [String],
        required: [true, 'Options are required'],
        validate: {
            validator: function(arr) {
                return arr.length === 4;
            },
            message: 'Each question must have exactly 4 options'
        }
    },
    correctAnswer: {
        type: String,
        required: [true, 'Correct answer is required']
    },
    concept: {
        type: String,
        required: [true, 'Concept tag is required'],
        enum: ['variables', 'loops', 'arrays', 'pointers', 'functions', 'oop', 'recursion', 'strings', 'conditions', 'memory', 'general']
    },
    difficulty: {
        type: String,
        required: [true, 'Difficulty level is required'],
        enum: ['Beginner', 'Intermediate', 'Advanced']
    }
});

const quizSchema = new mongoose.Schema({
    topic: {
        type: String,
        required: [true, 'Topic is required'],
        default: 'C++ Programming'
    },
    description: {
        type: String,
        default: 'Adaptive C++ Programming Quiz'
    },
    questions: {
        type: [questionSchema],
        default: []
    },
    totalQuestions: {
        type: Number,
        default: 0
    },
    isAIGenerated: {
        type: Boolean,
        default: false,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Quiz = mongoose.model('Quiz', quizSchema);

module.exports = Quiz;