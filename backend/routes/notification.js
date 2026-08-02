const express = require('express');
const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// ============================================
// GET /api/notifications
// Get user's notifications
// ============================================
router.get('/', async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.userId);
        const limit = parseInt(req.query.limit) || 20;
        const unreadOnly = req.query.unread === 'true';

        const filter = { userId: userId };
        if (unreadOnly) {
            filter.read = false;
        }

        const notifications = await Notification.find(filter)
            .sort({ createdAt: -1 })
            .limit(limit);

        const unreadCount = await Notification.countDocuments({
            userId: userId,
            read: false
        });

        res.status(200).json({
            success: true,
            data: {
                notifications: notifications,
                unreadCount: unreadCount,
                total: notifications.length
            }
        });

    } catch (error) {
        console.error('Get notifications error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching notifications'
        });
    }
});

// ============================================
// PATCH /api/notifications/:id/read
// ============================================
router.patch('/:id/read', async (req, res) => {
    try {
        const notification = await Notification.findOne({
            _id: req.params.id,
            userId: new mongoose.Types.ObjectId(req.user.userId)
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found'
            });
        }

        notification.read = true;
        await notification.save();

        res.status(200).json({
            success: true,
            message: 'Notification marked as read'
        });

    } catch (error) {
        console.error('Mark read error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while updating notification'
        });
    }
});

// ============================================
// PATCH /api/notifications/read-all
// ============================================
router.patch('/read-all', async (req, res) => {
    try {
        await Notification.updateMany(
            { userId: new mongoose.Types.ObjectId(req.user.userId), read: false },
            { read: true }
        );

        res.status(200).json({
            success: true,
            message: 'All notifications marked as read'
        });

    } catch (error) {
        console.error('Mark all read error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while updating notifications'
        });
    }
});

module.exports = router;