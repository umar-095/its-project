const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendOTP, verifyOTP } = require('../services/emailService');

const router = express.Router();

// ============================================
// POST /api/auth/send-otp
// Send OTP to email for verification
// ============================================
router.post('/send-otp', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        // Check if email already registered
        const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'This email is already registered' });
        }

        // Send OTP
        await sendOTP(email);

        res.status(200).json({ success: true, message: 'Verification code sent to your email!' });
    } catch (error) {
        console.error('Send OTP error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to send verification code' });
    }
});

// ============================================
// POST /api/auth/verify-otp
// Verify OTP before registration
// ============================================
router.post('/verify-otp', async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ success: false, message: 'Email and OTP are required' });
        }

        const result = verifyOTP(email, otp);

        if (result.success) {
            res.status(200).json({ success: true, message: result.message });
        } else {
            res.status(400).json({ success: false, message: result.message });
        }
    } catch (error) {
        console.error('Verify OTP error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// POST /api/auth/register
// Create account after OTP verification
// ============================================
router.post('/register', async (req, res) => {
    try {
        const { username, name, email, password } = req.body;

        if (!username || !name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        if (username.trim().length < 3) {
            return res.status(400).json({ success: false, message: 'Username must be at least 3 characters' });
        }

        const existingUsername = await User.findOne({ username: username.toLowerCase().trim() });
        if (existingUsername) {
            return res.status(409).json({ success: false, message: 'Username already taken' });
        }

        const existingEmail = await User.findOne({ email: email.toLowerCase().trim() });
        if (existingEmail) {
            return res.status(409).json({ success: false, message: 'Email already registered' });
        }

        const salt = await bcrypt.genSalt(12);
        const passwordHash = await bcrypt.hash(password, salt);

        const user = new User({
            username: username.toLowerCase().trim(),
            name: name.trim(),
            email: email.toLowerCase().trim(),
            passwordHash: passwordHash,
            role: 'student',
            badge: null,
            isActive: true,
        });

        await user.save();

        res.status(201).json({
            success: true,
            message: 'Account created successfully! Please login.',
            user: { id: user._id, username: user.username, name: user.name, email: user.email, role: user.role },
        });
    } catch (error) {
        console.error('Register error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// POST /api/auth/login
// ============================================
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ success: false, message: 'Username and password required' });
        }

        const user = await User.findOne({ username: username.toLowerCase().trim() });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid username or password' });
        }

        if (!user.isActive) {
            return res.status(403).json({ success: false, message: 'Account deactivated. Contact admin.' });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid username or password' });
        }

        const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });

        res.status(200).json({
            success: true,
            message: 'Login successful!',
            token,
            user: { id: user._id, username: user.username, name: user.name, email: user.email, role: user.role, badge: user.badge },
        });
    } catch (error) {
        console.error('Login error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// POST /api/auth/forgot-password
// Send OTP to email for password reset
// ============================================
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({ success: false, message: 'No account found with this email' });
        }

        await sendOTP(email);

        res.status(200).json({ success: true, message: 'Reset code sent to your email!' });
    } catch (error) {
        console.error('Forgot password error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to send reset code' });
    }
});

// ============================================
// POST /api/auth/reset-password
// Verify OTP and reset password
// ============================================
router.post('/reset-password', async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({ success: false, message: 'Email, OTP, and new password are required' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        const result = verifyOTP(email, otp);

        if (!result.success) {
            return res.status(400).json({ success: false, message: result.message });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const salt = await bcrypt.genSalt(12);
        const passwordHash = await bcrypt.hash(newPassword, salt);

        user.passwordHash = passwordHash;
        await user.save();

        res.status(200).json({ success: true, message: 'Password reset successfully! Please login.' });
    } catch (error) {
        console.error('Reset password error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// GET /api/auth/me
// ============================================
router.get('/me', async (req, res) => {
    try {
        const userId = req.header('x-user-id');
        if (!userId) return res.status(401).json({ success: false, message: 'No user ID' });
        const user = await User.findById(userId).select('-passwordHash');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;