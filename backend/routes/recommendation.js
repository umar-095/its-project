const express = require('express');
const Recommendation = require('../models/Recommendation');
const Attempt = require('../models/Attempt');
const { authMiddleware } = require('../middleware/authMiddleware');
const mongoose = require('mongoose');

const router = express.Router();

// ============================================
// POST /api/recommendations/generate
// Generate recommendations based on LATEST quiz
// ============================================
router.post('/generate', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { latestTopics, weakTopics, strongTopics, lastQuizScore } = req.body;

        // Get user's latest attempt from DB (source of truth)
        const attempts = await Attempt.find({ userId })
            .sort({ completedAt: -1 })
            .limit(1);

        if (attempts.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No quiz attempts found. Take a quiz first.'
            });
        }

        const latestAttempt = attempts[0];

        // Compute topic performance from latest attempt's responses
        const conceptMap = {};
        (latestAttempt.responses || []).forEach(response => {
            const concept = response.concept || 'General';
            if (!conceptMap[concept]) {
                conceptMap[concept] = { correct: 0, total: 0 };
            }
            conceptMap[concept].total++;
            if (response.isCorrect) {
                conceptMap[concept].correct++;
            }
        });

        const topicPerformance = Object.keys(conceptMap).map(concept => ({
            concept,
            accuracy: Math.round((conceptMap[concept].correct / conceptMap[concept].total) * 100),
            correct: conceptMap[concept].correct,
            total: conceptMap[concept].total
        }));

        // Generate recommendations based on WEAK topics from latest quiz
        const generated = topicPerformance
            .filter(t => t.accuracy < 60)
            .sort((a, b) => a.accuracy - b.accuracy)
            .map(topic => {
                let priority = 'low';
                let resources = [];

                if (topic.accuracy < 30) {
                    priority = 'high';
                    resources = [
                        { title: `${topic.concept} - Complete Guide`, type: 'Article' },
                        { title: `${topic.concept} Video Tutorial`, type: 'Video' },
                        { title: `${topic.concept} Practice Problems`, type: 'Practice' },
                    ];
                } else if (topic.accuracy < 50) {
                    priority = 'medium';
                    resources = [
                        { title: `${topic.concept} - Deep Dive`, type: 'Article' },
                        { title: `${topic.concept} Examples`, type: 'Video' },
                    ];
                } else {
                    priority = 'low';
                    resources = [
                        { title: `Advanced ${topic.concept}`, type: 'Article' },
                    ];
                }

                return {
                    concept: topic.concept,
                    accuracy: topic.accuracy,
                    priority,
                    title: `Improve your ${topic.concept} skills`,
                    description: `Your accuracy in ${topic.concept} is ${topic.accuracy}% (${topic.correct}/${topic.total} correct). Focus on these curated resources to strengthen this topic.`,
                    resources,
                    generatedAt: new Date(),
                    basedOnAttempt: latestAttempt._id,
                };
            });

        // Save recommendations to database (replace old ones)
        await Recommendation.deleteMany({ userId });
        const savedRecs = await Recommendation.insertMany(
            generated.map(rec => ({ ...rec, userId }))
        );

        res.status(200).json({
            success: true,
            message: 'Recommendations generated based on your last quiz',
            data: savedRecs,
        });

    } catch (error) {
        console.error('Generate recommendations error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while generating recommendations'
        });
    }
});

// ============================================
// GET /api/recommendations
// ============================================
router.get('/', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const recommendations = await Recommendation.find({ userId })
            .sort({ generatedAt: -1 });
        
        res.status(200).json({
            success: true,
            data: recommendations,
        });
    } catch (error) {
        console.error('Get recommendations error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching recommendations'
        });
    }
});

// ============================================
// PATCH /api/recommendations/:id/read
// ============================================
router.patch('/:id/read', authMiddleware, async (req, res) => {
    try {
        const recommendation = await Recommendation.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.userId },
            { isRead: true },
            { new: true }
        );

        if (!recommendation) {
            return res.status(404).json({
                success: false,
                message: 'Recommendation not found'
            });
        }

        res.status(200).json({ success: true, data: recommendation });
    } catch (error) {
        console.error('Mark read error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;