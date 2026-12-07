const express = require('express');
const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');
const Explanation = require('../models/Explanation');
const { authMiddleware } = require('../middleware/authMiddleware');
const { generateMCQExplanation } = require('../services/aiService');
const { generateCacheKey } = require('../services/explanationCache');
const { getLearnerSnapshot } = require('../services/learnerContext');

const router = express.Router();

const normalizeExplanation = (doc) => {
    const data = doc && doc.toObject ? doc.toObject() : doc;
    if (!data) return null;

    return {
        ...data,
        reasoningChain: data.reasoningChain || [],
        relatedConcepts: data.relatedConcepts || [],
        commonMistakes: data.commonMistakes || [],
        proTips: data.proTips || [],
        relatedPractice: data.relatedPractice || [],
    };
};

router.get('/attempt/:attemptId', authMiddleware, async (req, res) => {
    try {
        const attempt = await Attempt.findById(req.params.attemptId);
        if (!attempt) {
            return res.status(404).json({ success: false, message: 'Attempt not found' });
        }

        if (attempt.userId.toString() !== req.user.userId.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const explanations = await Explanation.find({
            attemptId: attempt._id,
            userId: req.user.userId,
        }).sort({ generatedAt: -1 });

        return res.status(200).json({
            success: true,
            data: explanations.map(normalizeExplanation),
        });
    } catch (error) {
        console.error('Get explanations for attempt error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to fetch explanations' });
    }
});

router.post('/generate', authMiddleware, async (req, res) => {
    try {
        const { attemptId, questionId } = req.body;

        if (!attemptId || !questionId) {
            return res.status(400).json({
                success: false,
                message: 'attemptId and questionId are required',
            });
        }

        const attempt = await Attempt.findById(attemptId);
        if (!attempt) {
            return res.status(404).json({ success: false, message: 'Attempt not found' });
        }

        if (attempt.userId.toString() !== req.user.userId.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const response = (attempt.responses || []).find((item) => String(item.questionId) === String(questionId));
        if (!response) {
            return res.status(404).json({ success: false, message: 'Question not found in attempt' });
        }

        const normalizedQuestionId = String(response.questionId || questionId);
        let options = Array.isArray(response.options) ? response.options : [];
        if (options.length < 2) {
            const quiz = await Quiz.findById(attempt.quizId).select('questions');
            const originalQuestion = quiz?.questions.id(normalizedQuestionId);
            options = originalQuestion?.options || [];
        }
        const normalizedOptions = options.map((option) => String(option).trim());
        if (normalizedOptions.length !== 4 ||
            new Set(normalizedOptions.map((option) => option.toLowerCase())).size !== 4 ||
            !normalizedOptions.includes(String(response.correctAnswer || '').trim()) ||
            !normalizedOptions.includes(String(response.selectedOption || '').trim())) {
            return res.status(422).json({
                success: false,
                message: 'The complete original answer choices are unavailable for this question.',
            });
        }

        const learnerSnapshot = await getLearnerSnapshot(req.user.userId);
        const cacheContext = JSON.stringify({
            userId: String(req.user.userId),
            attemptId: String(attempt._id),
            questionId: normalizedQuestionId,
            selectedAnswer: response.selectedOption || '',
            options,
            learningContext: learnerSnapshot.learningContext,
        });
        const currentKey = generateCacheKey(
            response.questionText || '',
            response.correctAnswer || '',
            cacheContext
        );

        let explanation = await Explanation.findOne({
            userId: req.user.userId,
            attemptId: attempt._id,
            questionId: normalizedQuestionId,
        });

        if (explanation) {
            explanation.hitCount += 1;
            explanation.lastAccessedAt = new Date();
            await explanation.save();
            return res.status(200).json({
                success: true,
                cached: true,
                data: normalizeExplanation(explanation),
            });
        }

        const generated = await generateMCQExplanation({
            questionText: response.questionText || '',
            options,
            correctAnswer: response.correctAnswer || '',
            selectedAnswer: response.selectedOption || '',
            concept: response.concept || 'General',
            difficulty: response.difficulty || 'Intermediate',
            learningContext: learnerSnapshot.learningContext,
        });

        explanation = new Explanation({
            userId: req.user.userId,
            attemptId: attempt._id,
            questionId: normalizedQuestionId,
            cacheKey: currentKey,
            questionText: response.questionText || '',
            selectedOption: response.selectedOption || '',
            correctAnswer: response.correctAnswer || '',
            isCorrect: Boolean(response.isCorrect),
            concept: response.concept || 'General',
            difficulty: response.difficulty || 'Intermediate',
            options,
            reasoningChain: generated.reasoningChain || [],
            relatedConcepts: generated.relatedConcepts || [],
            commonMistakes: generated.commonMistakes || [],
            proTips: generated.proTips || [],
            relatedPractice: generated.relatedPractice || [],
            source: 'gemini',
            model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
            generatedAt: new Date(),
            hitCount: 1,
            lastAccessedAt: new Date(),
        });

        await explanation.save();

        return res.status(201).json({
            success: true,
            cached: false,
            data: normalizeExplanation(explanation),
        });
    } catch (error) {
        console.error('Generate explanation error:', error.message);
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to generate AI explanation',
        });
    }
});

module.exports = router;
