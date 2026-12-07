const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Attempt = require('../models/Attempt');
const Recommendation = require('../models/Recommendation');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// ============================================
// All routes require admin privileges
// ============================================
router.use(authMiddleware, adminMiddleware);

// ============================================
// GET /api/admin/users
// List all users with search and pagination
// ============================================
router.get('/users', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const search = req.query.search || '';
        const role = req.query.role || '';

        // Build filter
        const filter = {};

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        if (role && ['student', 'admin'].includes(role)) {
            filter.role = role;
        }

        // Get total count
        const total = await User.countDocuments(filter);

        // Get users
        const users = await User.find(filter)
            .select('-passwordHash')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            data: {
                users: users,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalUsers: total,
                    perPage: limit
                }
            }
        });

    } catch (error) {
        console.error('Admin list users error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching users'
        });
    }
});

// ============================================
// GET /api/admin/report-users
// Compact directory for the searchable reports user picker
// ============================================
router.get('/report-users', async (req, res) => {
    try {
        const users = await User.find()
            .select('_id name email role isActive')
            .sort({ name: 1, email: 1 })
            .lean();

        res.status(200).json({ success: true, data: { users } });
    } catch (error) {
        console.error('Admin report users error:', error.message);
        res.status(500).json({ success: false, message: 'Server error while loading report users' });
    }
});

// ============================================
// GET /api/admin/users/:id
// Get single user details
// ============================================
router.get('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-passwordHash');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Get user's quiz stats
        const attemptCount = await Attempt.countDocuments({ userId: user._id });
        const lastAttempt = await Attempt.findOne({ userId: user._id })
            .sort({ completedAt: -1 })
            .select('score badgeEarned completedAt');

        res.status(200).json({
            success: true,
            data: {
                user: user,
                stats: {
                    totalQuizzes: attemptCount,
                    lastQuizScore: lastAttempt ? lastAttempt.score : null,
                    lastBadge: lastAttempt ? lastAttempt.badgeEarned : null,
                    lastQuizDate: lastAttempt ? lastAttempt.completedAt : null
                }
            }
        });

    } catch (error) {
        console.error('Admin get user error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching user'
        });
    }
});

// ============================================
// PUT /api/admin/users/:id
// Update user details
// ============================================
router.put('/users/:id', async (req, res) => {
    try {
        const { name, email, role, badge, isActive } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Update fields if provided
        if (name) user.name = name;
        if (email) user.email = email;
        if (role && ['student', 'admin'].includes(role)) user.role = role;
        if (badge && ['Beginner', 'Intermediate', 'Advanced'].includes(badge)) user.badge = badge;
        if (typeof isActive === 'boolean') user.isActive = isActive;

        await user.save();

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: {
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    badge: user.badge,
                    isActive: user.isActive
                }
            }
        });

    } catch (error) {
        console.error('Admin update user error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while updating user'
        });
    }
});

// ============================================
// PATCH /api/admin/users/:id/deactivate
// Deactivate or activate a user
// ============================================
router.patch('/users/:id/deactivate', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Toggle active status
        user.isActive = !user.isActive;
        await user.save();

        res.status(200).json({
            success: true,
            message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
            data: {
                userId: user._id,
                isActive: user.isActive
            }
        });

    } catch (error) {
        console.error('Admin deactivate user error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while updating user status'
        });
    }
});

// ============================================
// DELETE /api/admin/users/:id
// Delete a user
// ============================================
router.delete('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Prevent admin from deleting themselves
        if (user._id.toString() === req.user.userId.toString()) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own account'
            });
        }

        // Delete related data
        await Attempt.deleteMany({ userId: user._id });
        await Recommendation.deleteMany({ userId: user._id });
        await user.deleteOne();

        res.status(200).json({
            success: true,
            message: 'User and all related data deleted successfully'
        });

    } catch (error) {
        console.error('Admin delete user error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting user'
        });
    }
});

// ============================================
// GET /api/admin/stats
// Dashboard overview statistics
// ============================================
router.get('/stats', async (req, res) => {
    try {
        const [totalUsers, activeUsers, studentCount, adminCount, totalAttempts, avgScoreResult, badgeDistribution] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ isActive: true }),
            User.countDocuments({ role: 'student' }),
            User.countDocuments({ role: 'admin' }),
            Attempt.countDocuments(),
            Attempt.aggregate([
                { $group: { _id: null, average: { $avg: '$score' } } }
            ]),
            Attempt.aggregate([
                { $group: { _id: '$badgeEarned', count: { $sum: 1 } } }
            ])
        ]);

        const averageScore = avgScoreResult.length > 0
            ? Math.round(avgScoreResult[0].average * 10) / 10
            : 0;

        const report = {
            totalAttempts,
            averageScore,
            badgeDistribution: badgeDistribution.map(item => ({
                badge: item._id,
                count: item.count,
            })),
        };

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                activeUsers,
                inactiveUsers: totalUsers - activeUsers,
                totalStudents: studentCount,
                totalAdmins: adminCount,
                totalAttempts,
                averageScore,
                badgeDistribution: report.badgeDistribution,
                report,
            }
        });
    } catch (error) {
        console.error('Admin stats error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching admin stats'
        });
    }
});

// ============================================
// POST /api/admin/reports
// Generate system reports
// ============================================
router.post('/reports', async (req, res) => {
    try {
        const { reportType, startDate, endDate, userId } = req.body;

        // Build date filter
        const dateFilter = {};
        if (startDate && endDate) {
            dateFilter.completedAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const attemptFilter = { ...dateFilter };
        if (userId && ['quiz_stats', 'topic_performance'].includes(reportType)) {
            if (!mongoose.Types.ObjectId.isValid(userId)) {
                return res.status(400).json({ success: false, message: 'Invalid user ID' });
            }
            const reportUser = await User.findById(userId).select('_id');
            if (!reportUser) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }
            attemptFilter.userId = reportUser._id;
        }

        let reportData = {};

        switch (reportType) {
            case 'active_users':
                // Count users by role
                const totalUsers = await User.countDocuments();
                const activeUsers = await User.countDocuments({ isActive: true });
                const studentCount = await User.countDocuments({ role: 'student' });
                const adminCount = await User.countDocuments({ role: 'admin' });

                reportData = {
                    totalUsers,
                    activeUsers,
                    inactiveUsers: totalUsers - activeUsers,
                    students: studentCount,
                    admins: adminCount
                };
                break;

            case 'quiz_stats':
                // Quiz statistics
                const totalAttempts = await Attempt.countDocuments(attemptFilter);
                const avgScoreResult = await Attempt.aggregate([
                    { $match: attemptFilter },
                    { $group: { _id: null, average: { $avg: '$score' } } }
                ]);
                const averageScore = avgScoreResult.length > 0
                    ? Math.round(avgScoreResult[0].average * 10) / 10
                    : 0;

                const badgeDistribution = await Attempt.aggregate([
                    { $match: attemptFilter },
                    { $group: { _id: '$badgeEarned', count: { $sum: 1 } } }
                ]);

                reportData = {
                    totalAttempts,
                    averageScore,
                    badgeDistribution: badgeDistribution.map(b => ({
                        badge: b._id,
                        count: b.count
                    }))
                };
                break;

            case 'topic_performance':
                // Topic performance across all users or the selected user.
                const topicStats = await Attempt.aggregate([
                    { $match: attemptFilter },
                    { $unwind: '$responses' },
                    { $group: {
                        _id: '$responses.concept',
                        totalQuestions: { $sum: 1 },
                        correctAnswers: {
                            $sum: { $cond: ['$responses.isCorrect', 1, 0] }
                        }
                    }},
                    { $addFields: {
                        concept: '$_id',
                        accuracy: {
                            $round: [
                                { $multiply: [
                                    { $divide: ['$correctAnswers', '$totalQuestions'] },
                                    100
                                ]},
                                1
                            ]
                        }
                    }},
                    { $sort: { accuracy: 1 } },
                    { $project: { _id: 0, concept: 1, totalQuestions: 1, correctAnswers: 1, accuracy: 1 } }
                ]);

                reportData = { topicPerformance: topicStats };
                break;

            default:
                return res.status(400).json({
                    success: false,
                    message: 'Invalid report type. Use: active_users, quiz_stats, or topic_performance'
                });
        }

        res.status(200).json({
            success: true,
            data: {
                reportType: reportType,
                generatedAt: new Date(),
                period: { startDate: startDate || 'all time', endDate: endDate || 'now' },
                report: reportData
            }
        });

    } catch (error) {
        console.error('Admin reports error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while generating report'
        });
    }
});

module.exports = router;