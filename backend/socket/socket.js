const { Server } = require('socket.io');
const Notification = require('../models/Notification');

let io = null;

/**
 * Initialize Socket.IO with the HTTP server
 * @param {object} server - HTTP server instance
 */
function initSocket(server) {
    io = new Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:3000', // React frontend URL
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        console.log(`🔌 User connected: ${socket.id}`);

        // Join a room based on user ID
        // This allows sending notifications to specific users
        socket.on('join', (userId) => {
            socket.join(userId);
            console.log(`👤 User ${userId} joined their room`);
        });

        // Leave the room
        socket.on('leave', (userId) => {
            socket.leave(userId);
            console.log(`👤 User ${userId} left their room`);
        });

        socket.on('disconnect', () => {
            console.log(`🔌 User disconnected: ${socket.id}`);
        });
    });

    console.log('✅ Socket.IO initialized');
    return io;
}

/**
 * Get the Socket.IO instance
 * @returns {object} Socket.IO server instance
 */
function getIO() {
    if (!io) {
        throw new Error('Socket.IO not initialized! Call initSocket first.');
    }
    return io;
}

/**
 * Send a real-time notification to a specific user
 * @param {string} userId - The user's MongoDB ID
 * @param {object} notification - { message, type, relatedId }
 */
async function sendNotification(userId, notificationData) {
    try {
        // 1. Save to database
        const notification = new Notification({
            userId: userId,
            message: notificationData.message,
            type: notificationData.type,
            relatedId: notificationData.relatedId || null
        });

        await notification.save();

        // 2. Emit real-time event to the user's room
        if (io) {
            io.to(userId.toString()).emit('notification', {
                _id: notification._id,
                message: notification.message,
                type: notification.type,
                relatedId: notification.relatedId,
                read: false,
                createdAt: notification.createdAt
            });
        }

        console.log(`📨 Notification sent to user ${userId}: ${notificationData.message}`);
    } catch (error) {
        console.error('Error sending notification:', error.message);
    }
}

module.exports = { initSocket, getIO, sendNotification };