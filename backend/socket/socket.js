const Notification = require('../models/Notification');

/**
 * Socket.IO hata diya gaya hai (free hosting par WebSockets allow nahi).
 * Notifications ab sirf database mein save hoti hain aur frontend
 * unhe normal API (/api/notifications) se padhta hai.
 */
function initSocket(server) {
    console.log('ℹ️ Socket.IO disabled (notifications are stored in the database)');
    return null;
}

function getIO() {
    return null;
}

/**
 * Save a notification for a specific user
 * @param {string} userId - The user's MongoDB ID
 * @param {object} notificationData - { message, type, relatedId }
 */
async function sendNotification(userId, notificationData) {
    try {
        const notification = new Notification({
            userId: userId,
            message: notificationData.message,
            type: notificationData.type,
            relatedId: notificationData.relatedId || null
        });

        await notification.save();
        console.log(`📨 Notification saved for user ${userId}: ${notificationData.message}`);
    } catch (error) {
        console.error('Error sending notification:', error.message);
    }
}

module.exports = { initSocket, getIO, sendNotification };