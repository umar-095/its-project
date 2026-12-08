const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { sendOTP, verifyOTP } = require('../services/emailService');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

function emailDeliveryFailure(res, error, action) {
    if (error.code === 'OTP_RESEND_COOLDOWN') {
        return res.status(429).json({ success: false, message: error.message });
    }

    console.error(`${action} failed`, {
        code: error.code || 'EMAIL_DELIVERY_FAILED',
        smtpCode: error.smtpCode,
    });

    if (error.code === 'EMAIL_AUTH_FAILED') {
        return res.status(503).json({
            success: false,
            message: 'Email authentication failed. Configure a valid Gmail App Password or SMTP username and password.',
        });
    }
    if (error.code === 'EMAIL_CONFIG_MISSING' || error.code === 'EMAIL_CONFIG_INVALID') {
        return res.status(503).json({
            success: false,
            message: 'Email delivery is not configured correctly. Contact the administrator.',
        });
    }
    return res.status(503).json({
        success: false,
        message: 'Email delivery is temporarily unavailable. Please try again later.',
    });
}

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
        await sendOTP(email, 'registration');

        res.status(200).json({ success: true, message: 'Verification code sent to your email!' });
    } catch (error) {
        return emailDeliveryFailure(res, error, 'Send verification email');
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

        const result = verifyOTP(email, otp, 'registration');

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

        const token = jwt.sign(
            { userId: user._id, role: user.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '24h' }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful!',
            token,
            user: { 
                id: user._id, 
                username: user.username, 
                name: user.name, 
                email: user.email, 
                role: user.role, 
                badge: user.badge 
            },
        });
    } catch (error) {
        console.error('Login error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// POST /api/auth/forgot-password
// Send a reset code without revealing whether the email or role exists.
// ============================================
router.post('/forgot-password', async (req, res) => {
    try {
        const email = typeof req.body.email === 'string' ? req.body.email.toLowerCase().trim() : '';
        const role = req.body.role;

        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        if (role !== undefined && !['student', 'admin'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid account type' });
        }

        const userFilter = { email };
        if (role) userFilter.role = role;
        const user = await User.findOne(userFilter).select('_id');
        if (user) {
            let resetCodeSent = false;
            try {
                await sendOTP(email, 'password_reset');
                resetCodeSent = true;
            } catch (error) {
                if (error.code !== 'OTP_RESEND_COOLDOWN') throw error;
            }
            if (resetCodeSent) {
                await User.updateOne(
                    { _id: user._id },
                    { $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 } }
                );
            }
        }

        res.status(200).json({
            success: true,
            message: 'If an account matches those details, a password reset code will be sent.',
        });
    } catch (error) {
        return emailDeliveryFailure(res, error, 'Send password reset email');
    }
});

// ============================================
// POST /api/auth/verify-reset-otp
// Verify a reset code and issue a short-lived reset-only token.
// ============================================
router.post('/verify-reset-otp', async (req, res) => {
    try {
        const email = typeof req.body.email === 'string' ? req.body.email.toLowerCase().trim() : '';
        const { otp, role } = req.body;

        if (!email || !otp || !['student', 'admin'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Email, account type, and reset code are required' });
        }

        const user = await User.findOne({ email, role }).select('_id role');
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired reset code. Request a new code and try again.' });
        }

        const resetToken = jwt.sign(
            { sub: user._id.toString(), role, purpose: 'password_reset' },
            process.env.JWT_SECRET,
            { expiresIn: '10m' }
        );

        const result = verifyOTP(email, otp, 'password_reset');
        if (!result.success) {
            return res.status(400).json({ success: false, message: result.message });
        }

        user.passwordResetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.passwordResetExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await user.save();

        res.status(200).json({ success: true, resetToken });
    } catch (error) {
        console.error('Verify reset code error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to verify reset code' });
    }
});

// ============================================
// POST /api/auth/reset-password
// Reset using the short-lived token issued after OTP verification.
// ============================================
router.post('/reset-password', async (req, res) => {
    try {
        const { resetToken, newPassword, role } = req.body;

        if (!resetToken || !newPassword || !['student', 'admin'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Reset token, account type, and new password are required' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        let payload;
        try {
            payload = jwt.verify(resetToken, process.env.JWT_SECRET);
        } catch (error) {
            return res.status(400).json({ success: false, message: 'Reset session expired. Request a new code.' });
        }

        if (payload.purpose !== 'password_reset' || payload.role !== role || !payload.sub) {
            return res.status(400).json({ success: false, message: 'Invalid reset session. Request a new code.' });
        }

        const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
        const user = await User.findOneAndUpdate(
            {
                _id: payload.sub,
                role,
                passwordResetTokenHash: tokenHash,
                passwordResetExpiresAt: { $gt: new Date() },
            },
            {
                $set: { passwordHash: await bcrypt.hash(newPassword, 12) },
                $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
            },
            { new: true }
        );
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired reset session. Request a new code.' });
        }

        res.status(200).json({ success: true, message: 'Password reset successfully. Please sign in.' });
    } catch (error) {
        console.error('Reset password error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// GET /api/auth/me
// Get current user profile
// ============================================
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId).select('-passwordHash');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.status(200).json({ success: true, user });
    } catch (error) {
        console.error('Get profile error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// PUT /api/auth/update-profile
// Update user profile name
// ============================================
router.put('/update-profile', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const hasName = Object.prototype.hasOwnProperty.call(req.body, 'name');
        const hasEmail = Object.prototype.hasOwnProperty.call(req.body, 'email');

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (!hasName && !hasEmail) {
            return res.status(400).json({
                success: false,
                message: 'Name or email is required',
            });
        }

        if (hasName) {
            if (typeof req.body.name !== 'string' || !req.body.name.trim()) {
                return res.status(400).json({ success: false, message: 'Name cannot be empty' });
            }
            user.name = req.body.name.trim();
        }

        if (hasEmail) {
            if (typeof req.body.email !== 'string') {
                return res.status(400).json({ success: false, message: 'A valid email address is required' });
            }
            const email = req.body.email.trim().toLowerCase();
            if (!/^\S+@\S+\.\S+$/.test(email)) {
                return res.status(400).json({ success: false, message: 'A valid email address is required' });
            }

            const existingUser = await User.findOne({ email, _id: { $ne: userId } }).select('_id');
            if (existingUser) {
                return res.status(409).json({ success: false, message: 'Email address is already in use' });
            }
            user.email = email;
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: { 
                id: user._id, 
                username: user.username, 
                name: user.name, 
                email: user.email, 
                role: user.role,
                badge: user.badge
            }
        });
    } catch (error) {
        if (error.code === 11000 && error.keyPattern?.email) {
            return res.status(409).json({ success: false, message: 'Email address is already in use' });
        }
        console.error('Update profile error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// POST /api/auth/change-password
// Change user password with current password verification
// ============================================
router.post('/change-password', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ 
                success: false, 
                message: 'Current password and new password are required' 
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ 
                success: false, 
                message: 'New password must be at least 6 characters' 
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Verify current password
        const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ 
                success: false, 
                message: 'Current password is incorrect' 
            });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(12);
        const passwordHash = await bcrypt.hash(newPassword, salt);
        user.passwordHash = passwordHash;
        await user.save();

        res.status(200).json({ 
            success: true, 
            message: 'Password changed successfully' 
        });
    } catch (error) {
        console.error('Change password error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// DELETE /api/auth/delete-account
// Delete user account
// ============================================
router.delete('/delete-account', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password is required to delete account' 
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Verify password before deleting
        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ 
                success: false, 
                message: 'Password is incorrect' 
            });
        }

        await User.findByIdAndDelete(userId);

        res.status(200).json({ 
            success: true, 
            message: 'Account deleted successfully' 
        });
    } catch (error) {
        console.error('Delete account error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;