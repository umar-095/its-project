const express = require('express');
const fs = require('fs');
const path = require('path');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Public route - no auth needed to read
router.get('/public', async (req, res) => {
    try {
        const settingsPath = path.join(__dirname, '..', 'data', 'settings.json');
        let settings = {
            siteName: 'Intelligent Tutoring System',
            maxQuestions: 30,
            enableNotifications: true,
            enableFeedback: true,
        };
        if (fs.existsSync(settingsPath)) {
            settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
        }
        res.status(200).json({ success: true, data: settings });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Admin routes
router.use(authMiddleware, adminMiddleware);

router.get('/', async (req, res) => {
    try {
        const settingsPath = path.join(__dirname, '..', 'data', 'settings.json');
        let settings = {
            siteName: 'Intelligent Tutoring System',
            maxQuestions: 30,
            enableNotifications: true,
            enableFeedback: true,
        };
        if (fs.existsSync(settingsPath)) {
            settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
        }
        res.status(200).json({ success: true, data: settings });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

router.put('/', async (req, res) => {
    try {
        const settingsPath = path.join(__dirname, '..', 'data', 'settings.json');
        const dir = path.dirname(settingsPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(settingsPath, JSON.stringify(req.body, null, 2));
        res.status(200).json({ success: true, message: 'Settings saved!' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;