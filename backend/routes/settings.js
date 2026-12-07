const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { readSettings, saveSettings } = require('../utils/settingsStore');

const router = express.Router();

// Public route - no auth needed to read
router.get('/public', async (req, res) => {
    try {
        const settings = readSettings();
        res.status(200).json({ success: true, data: settings });
    } catch (error) {
        console.error('Get public settings error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Admin routes
router.use(authMiddleware, adminMiddleware);

router.get('/', async (req, res) => {
    try {
        const settings = readSettings();
        res.status(200).json({ success: true, data: settings });
    } catch (error) {
        console.error('Get settings error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

router.put('/', async (req, res) => {
    try {
        const settings = saveSettings(req.body);
        res.status(200).json({ success: true, message: 'Settings saved!', data: settings });
    } catch (error) {
        if (error instanceof TypeError) {
            return res.status(400).json({ success: false, message: error.message });
        }
        console.error('Save settings error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;