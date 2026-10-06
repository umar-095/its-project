const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
    title: String,
    type: String,
    url: String,
});

const recommendationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    concept: {
        type: String,
        required: true
    },
    accuracy: {
        type: Number,
        default: 0
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    title: String,
    description: String,
    resources: [resourceSchema],
    isRead: {
        type: Boolean,
        default: false
    },
    basedOnAttempt: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Attempt'
    },
    generatedAt: {
        type: Date,
        default: Date.now
    }
});

recommendationSchema.index({ userId: 1, generatedAt: -1 });

const Recommendation = mongoose.model('Recommendation', recommendationSchema);

module.exports = Recommendation;