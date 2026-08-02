const express = require('express');
const fs = require('fs');
const path = require('path');
const Feedback = require('../models/Feedback');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Helper to check if feedback is enabled
function isFeedbackEnabled() {
    try {
        const settingsPath = path.join(__dirname, '..', 'data', 'settings.json');
        if (fs.existsSync(settingsPath)) {
            const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
            return settings.enableFeedback !== false;
        }
    } catch (error) {
        // If settings file doesn't exist, default to enabled
    }
    return true;
}

// Submit feedback
router.post('/', authMiddleware, async (req, res) => {
    try {
        // Check if feedback is enabled in settings
        if (!isFeedbackEnabled()) {
            return res.status(403).json({
                success: false,
                message: 'Feedback submission is currently disabled by administrator.'
            });
        }

        const { rating, message } = req.body;
        
        if (!rating || !message) {
            return res.status(400).json({ success: false, message: 'Rating and message required' });
        }

        const feedback = new Feedback({
            userId: req.user.userId,
            userName: req.user.name,
            rating,
            message
        });

        await feedback.save();

        res.status(201).json({ success: true, message: 'Feedback submitted! Thank you!' });
    } catch (error) {
        console.error('Submit feedback error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get all feedback
router.get('/', async (req, res) => {
    try {
        const feedbacks = await Feedback.find().sort({ createdAt: -1 }).limit(10);
        res.status(200).json({ success: true, data: feedbacks });
    } catch (error) {
        console.error('Get feedback error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;