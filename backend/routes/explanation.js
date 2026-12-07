const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { generateMCQExplanation } = require('../services/aiService');
const { generateCacheKey, getCachedExplanation, saveExplanation } = require('../services/explanationCache');
const Explanation = require('../models/Explanation');
const { getLearnerSnapshot } = require('../services/learnerContext');

const router = express.Router();

router.get('/cache-stats', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const [totalDocs, totalHits] = await Promise.all([
            Explanation.countDocuments(),
            Explanation.aggregate([
                { $group: { _id: null, totalHits: { $sum: '$hitCount' } } }
            ])
        ]);

        const totalHitCount = totalHits[0]?.totalHits || 0;
        const hitRate = totalDocs > 0 ? ((totalHitCount / totalDocs) * 100).toFixed(2) : 0;

        res.json({
            success: true,
            data: {
                totalExplanations: totalDocs,
                totalCacheHits: totalHitCount,
                hitRate: Number(hitRate),
            },
        });
    } catch (error) {
        console.error('Cache stats error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to load cache stats' });
    }
});

router.post('/generate', authMiddleware, async (req, res) => {
    try {
        const { questionText, options, correctAnswer, selectedAnswer, concept, difficulty } = req.body;

        if (!questionText || !correctAnswer) {
            return res.status(400).json({
                success: false,
                message: 'questionText and correctAnswer required'
            });
        }

        const normalizedOptions = Array.isArray(options) ? options : [];
        const normalizedSelectedAnswer = selectedAnswer || '';
        const learnerSnapshot = await getLearnerSnapshot(req.user.userId);
        const cacheContext = JSON.stringify({
            userId: String(req.user.userId),
            selectedAnswer: normalizedSelectedAnswer,
            options: normalizedOptions,
            learningContext: learnerSnapshot.learningContext,
        });
        const cacheKey = generateCacheKey(questionText, correctAnswer, cacheContext);
        const cached = await getCachedExplanation(cacheKey);

        if (cached) {
            return res.json({
                success: true,
                data: cached,
                cached: true,
            });
        }

        const payload = {
            questionText,
            options: normalizedOptions,
            correctAnswer,
            selectedAnswer: normalizedSelectedAnswer,
            concept: concept || 'General',
            difficulty: difficulty || 'Intermediate',
            learningContext: learnerSnapshot.learningContext,
        };

        const generated = await generateMCQExplanation(payload);
        const saved = await saveExplanation(cacheKey, {
            userId: req.user.userId,
            questionText,
            options: normalizedOptions,
            selectedOption: normalizedSelectedAnswer,
            correctAnswer,
            concept: payload.concept,
            difficulty: payload.difficulty,
            ...generated,
            source: 'gemini',
            model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
        });

        return res.status(201).json({
            success: true,
            data: saved,
            cached: false,
        });
    } catch (error) {
        console.error('Explanation generation error:', error.message);
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to generate explanation',
        });
    }
});

router.post('/batch', authMiddleware, async (req, res) => {
    try {
        const { questions } = req.body;

        if (!Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'questions array required',
            });
        }

        if (questions.length > 5) {
            return res.status(400).json({
                success: false,
                message: 'Max 5 questions per batch. Please split.',
            });
        }

        const learnerSnapshot = await getLearnerSnapshot(req.user.userId);
        const results = [];
        for (const question of questions) {
            const options = Array.isArray(question.options) ? question.options : [];
            const selectedAnswer = question.selectedAnswer || '';
            const cacheContext = JSON.stringify({
                userId: String(req.user.userId),
                selectedAnswer,
                options,
                learningContext: learnerSnapshot.learningContext,
            });
            const cacheKey = generateCacheKey(question.questionText, question.correctAnswer, cacheContext);
            const cached = await getCachedExplanation(cacheKey);

            if (cached) {
                results.push({ ...cached.toObject(), cached: true });
                continue;
            }

            try {
                const aiData = await generateMCQExplanation({
                    questionText: question.questionText,
                    options,
                    correctAnswer: question.correctAnswer,
                    concept: question.concept || 'General',
                    difficulty: question.difficulty || 'Intermediate',
                    selectedAnswer,
                    learningContext: learnerSnapshot.learningContext,
                });

                const saved = await saveExplanation(cacheKey, {
                    userId: req.user.userId,
                    questionText: question.questionText,
                    options,
                    selectedOption: selectedAnswer,
                    correctAnswer: question.correctAnswer,
                    concept: question.concept || 'General',
                    difficulty: question.difficulty || 'Intermediate',
                    ...aiData,
                    source: 'gemini',
                    model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
                });

                results.push({ ...saved.toObject(), cached: false });
            } catch (err) {
                results.push({ questionText: question.questionText, error: err.message });
            }
        }

        return res.json({ success: true, data: results });
    } catch (error) {
        console.error('Batch explanation error:', error.message);
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/by-question', authMiddleware, async (req, res) => {
    try {
        const { questionText, correctAnswer } = req.query;

        if (!questionText || !correctAnswer) {
            return res.status(400).json({
                success: false,
                message: 'questionText and correctAnswer required',
            });
        }

        const explanation = await Explanation.findOne({
            userId: req.user.userId,
            questionText,
            correctAnswer,
        }).sort({ generatedAt: -1 });

        if (!explanation) {
            return res.status(404).json({
                success: false,
                message: 'Explanation not found',
            });
        }

        return res.json({
            success: true,
            data: explanation,
        });
    } catch (error) {
        console.error('Fetch explanation error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch explanation',
        });
    }
});

module.exports = router;
