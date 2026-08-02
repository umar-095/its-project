const express = require('express');
const mongoose = require('mongoose');
const Attempt = require('../models/Attempt');
const Feedback = require('../models/Feedback');
const User = require('../models/User');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware, adminMiddleware);

router.get('/', async (req, res) => {
    try {
        const logs = [];

        // Get recent quiz attempts
        const attempts = await Attempt.find()
            .sort({ completedAt: -1 })
            .limit(20)
            .populate('userId', 'name email');

        attempts.forEach(a => {
            logs.push({
                user: a.userId?.name || 'Unknown',
                action: 'Completed quiz',
                target: `Score: ${a.score}% - Badge: ${a.badgeEarned}`,
                timestamp: a.completedAt,
                type: 'quiz',
            });
        });

        // Get recent feedback
        const feedbacks = await Feedback.find()
            .sort({ createdAt: -1 })
            .limit(10);

        feedbacks.forEach(f => {
            logs.push({
                user: f.userName || 'Unknown',
                action: 'Submitted feedback',
                target: `${'★'.repeat(f.rating)} - "${f.message.substring(0, 50)}..."`,
                timestamp: f.createdAt,
                type: 'feedback',
            });
        });

        // Get recent registrations
        const newUsers = await User.find()
            .sort({ createdAt: -1 })
            .limit(10);

        newUsers.forEach(u => {
            logs.push({
                user: u.name,
                action: 'Registered account',
                target: u.email,
                timestamp: u.createdAt,
                type: 'user_management',
            });
        });

        // Sort all logs by timestamp
        logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        res.status(200).json({
            success: true,
            data: logs.slice(0, 50),
        });
    } catch (error) {
        console.error('Audit log error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;