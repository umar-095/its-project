const Notification = require('../models/Notification');

function initSocket() {
    return null;
}

function getIO() {
    return null;
}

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
        console.error('Error saving notification:', error.message);
    }
}

module.exports = { initSocket, getIO, sendNotification };