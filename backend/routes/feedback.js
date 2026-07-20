const express = require('express');
const Feedback = require('../models/Feedback');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Submit feedback
router.post('/', authMiddleware, async (req, res) => {
    try {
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

        res.status(201).json({ success: true, message: 'Feedback submitted!' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get all feedback
router.get('/', async (req, res) => {
    try {
        const feedbacks = await Feedback.find().sort({ createdAt: -1 }).limit(10);
        res.status(200).json({ success: true, data: feedbacks });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;