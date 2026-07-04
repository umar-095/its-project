const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['book', 'video', 'article'],
        required: true
    },
    url: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: ''
    },
    source: {
        type: String,
        enum: ['internal', 'google_books', 'youtube'],
        required: true
    },
    relevanceScore: {
        type: Number,
        min: 0,
        max: 1,
        default: 0.5
    }
});

const recommendationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
    },
    weakConcepts: [{
        type: String
    }],
    resources: [resourceSchema],
    generatedAt: {
        type: Date,
        default: Date.now
    }
});

// Index for faster recommendations lookup
recommendationSchema.index({ userId: 1, generatedAt: -1 });

const Recommendation = mongoose.model('Recommendation', recommendationSchema);

module.exports = Recommendation;