const express = require('express');
const Attempt = require('../models/Attempt');
const { authMiddleware } = require('../middleware/authMiddleware');
const mongoose = require('mongoose');

const router = express.Router();

// ============================================
// GET /api/progress
// Get student's quiz history and performance
// ============================================
router.get('/', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        // Fetch all attempts for this student (newest first)
        const attempts = await Attempt.find({ userId: userId })
            .sort({ completedAt: -1 })
            .select('-responses'); // Exclude detailed responses for performance

        if (attempts.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'No quiz attempts yet. Take your first quiz!',
                data: {
                    totalQuizzes: 0,
                    averageScore: 0,
                    currentBadge: req.user.badge || 'None',
                    attempts: [],
                    topicPerformance: []
                }
            });
        }

        // Calculate overall stats
        const totalQuizzes = attempts.length;
        const totalScore = attempts.reduce((sum, a) => sum + a.score, 0);
        const averageScore = Math.round(totalScore / totalQuizzes);

        // Get highest score
        const highestScore = Math.max(...attempts.map(a => a.score));

        // Get latest badge
        const latestBadge = attempts[0].badgeEarned;

        // Format attempts for display
        const formattedAttempts = attempts.map(a => ({
            attemptId: a._id,
            score: a.score,
            badgeEarned: a.badgeEarned,
            correctAnswers: a.correctAnswers,
            totalQuestions: a.totalQuestions,
            completedAt: a.completedAt
        }));

        // Calculate topic‑wise performance
        const topicPerformance = await calculateTopicPerformance(userId);

        res.status(200).json({
            success: true,
            data: {
                totalQuizzes: totalQuizzes,
                averageScore: averageScore,
                highestScore: highestScore,
                currentBadge: latestBadge,
                attempts: formattedAttempts,
                topicPerformance: topicPerformance
            }
        });

    } catch (error) {
        console.error('Progress error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching progress'
        });
    }
});

// ============================================
// GET /api/progress/detail/:attemptId
// Get detailed results for a specific attempt
// ============================================
router.get('/detail/:attemptId', authMiddleware, async (req, res) => {
    try {
        const attempt = await Attempt.findOne({
            _id: req.params.attemptId,
            userId: req.user.userId
        });

        if (!attempt) {
            return res.status(404).json({
                success: false,
                message: 'Attempt not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                attemptId: attempt._id,
                score: attempt.score,
                badgeEarned: attempt.badgeEarned,
                correctAnswers: attempt.correctAnswers,
                totalQuestions: attempt.totalQuestions,
                completedAt: attempt.completedAt,
                responses: attempt.responses.map(r => ({
                    questionText: r.questionText,
                    selectedOption: r.selectedOption,
                    correctAnswer: r.correctAnswer,
                    isCorrect: r.isCorrect,
                    concept: r.concept,
                    difficulty: r.difficulty
                }))
            }
        });

    } catch (error) {
        console.error('Progress detail error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching attempt details'
        });
    }
});

// ============================================
// Helper: Calculate Topic‑Wise Performance
// ============================================
async function calculateTopicPerformance(userId) {
    // Use MongoDB aggregation pipeline
    const result = await Attempt.aggregate([
        // Step 1: Filter by this user
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },

        // Step 2: Unwind responses array (each answer becomes a separate document)
        { $unwind: '$responses' },

        // Step 3: Group by concept
        { $group: {
            _id: '$responses.concept',
            totalQuestions: { $sum: 1 },
            correctAnswers: {
                $sum: { $cond: ['$responses.isCorrect', 1, 0] }
            }
        }},

        // Step 4: Calculate accuracy percentage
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

        // Step 5: Sort by accuracy (weakest first)
        { $sort: { accuracy: 1 } },

        // Step 6: Clean up output
        { $project: {
            _id: 0,
            concept: 1,
            totalQuestions: 1,
            correctAnswers: 1,
            accuracy: 1
        }}
    ]);

    return result;
}

module.exports = router;