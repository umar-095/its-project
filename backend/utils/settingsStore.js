const fs = require('fs');
const path = require('path');

const SETTINGS_PATH = path.join(__dirname, '..', 'data', 'settings.json');
const DEFAULT_SETTINGS = {
    siteName: 'Intelligent Tutoring System',
    maxQuestions: 30,
    enableNotifications: true,
    enableFeedback: true,
};
const ALLOWED_QUESTION_COUNTS = [15, 30, 50];

function validateSettings(settings) {
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
        throw new TypeError('Settings must be an object');
    }
    if (typeof settings.siteName !== 'string' || !settings.siteName.trim()) {
        throw new TypeError('Site name must be a non-empty string');
    }
    if (!ALLOWED_QUESTION_COUNTS.includes(settings.maxQuestions)) {
        throw new TypeError('Max questions must be 15, 30, or 50');
    }
    if (typeof settings.enableNotifications !== 'boolean' || typeof settings.enableFeedback !== 'boolean') {
        throw new TypeError('Feature settings must be boolean values');
    }
}

function readSettings() {
    if (!fs.existsSync(SETTINGS_PATH)) return { ...DEFAULT_SETTINGS };

    const stored = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf8'));
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) {
        throw new TypeError('Settings must be an object');
    }
    const settings = { ...DEFAULT_SETTINGS, ...stored };
    validateSettings(settings);
    return settings;
}

function saveSettings(updates) {
    if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
        throw new TypeError('Settings must be an object');
    }
    const settings = { ...readSettings(), ...updates };
    validateSettings(settings);
    fs.mkdirSync(path.dirname(SETTINGS_PATH), { recursive: true });
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2));
    return settings;
}

module.exports = {
    ALLOWED_QUESTION_COUNTS,
    readSettings,
    saveSettings,
};
