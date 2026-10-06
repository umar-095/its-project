const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ============================================
// Auth Middleware
// Verifies JWT token and attaches user to request
// ============================================
const authMiddleware = async (req, res, next) => {
    try {
        // 1. Get token from Authorization header
        const authHeader = req.header('Authorization');

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        // 2. Extract the token (format: "Bearer <token>")
        const tokenParts = authHeader.split(' ');

        if (tokenParts.length !== 2 || tokenParts[0] !== 'Bearer') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token format. Use: Bearer <token>'
            });
        }

        const token = tokenParts[1];

        // 3. Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 4. Find the user (to make sure they still exist)
        const user = await User.findById(decoded.userId).select('-passwordHash');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User no longer exists'
            });
        }

        // 5. Check if user account is active
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Your account has been deactivated'
            });
        }

        // 6. Attach user info to request object
        req.user = {
            userId: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            badge: user.badge
        };

        // 7. Also attach full user for convenience
        req.userData = user;

        // 8. Continue to the next middleware/route handler
        next();

    } catch (error) {
        // Handle specific JWT errors
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token has expired. Please login again.'
            });
        }

        // Generic server error
        console.error('Auth middleware error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error during authentication'
        });
    }
};

// ============================================
// Optional: Admin Middleware
// Checks if the authenticated user is an admin
// Must be used AFTER authMiddleware
// ============================================
const adminMiddleware = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }
};

// ============================================
// Optional: Role-based Middleware Factory
// ============================================
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        if (roles.includes(req.user.role)) {
            next();
        } else {
            res.status(403).json({
                success: false,
                message: 'Access denied. Required role: ' + roles.join(' or ')
            });
        }
    };
};

module.exports = { authMiddleware, adminMiddleware, requireRole };