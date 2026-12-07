const express = require('express');
const ChatHistory = require('../models/ChatHistory');
const Quiz = require('../models/Quiz');
const { authMiddleware } = require('../middleware/authMiddleware');
const { streamChat, generateQuizFromTopic, generateExamples, reviewCode } = require('../services/aiService');
const { getLearnerSnapshot, selectQuizDifficulty } = require('../services/learnerContext');
const { normalizeGeneratedQuestions } = require('../services/quizQuestions');

const router = express.Router();

/**
 * Safely write SSE data — JSON.stringify handles newlines correctly
 */
function writeSSE(res, data) {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
}

// ============================================
// POST /api/ai/chat/stream
// ============================================
router.post('/chat/stream', authMiddleware, async (req, res) => {
    try {
        const { message, chatId, mode, freshContext } = req.body;
        const userId = req.user.userId;

        if (!message || !message.trim()) {
            return res.status(400).json({ success: false, message: 'Message is required' });
        }

        const learnerSnapshot = await getLearnerSnapshot(userId);
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();

        let chat;
        if (chatId) {
            chat = await ChatHistory.findOne({ _id: chatId, userId });
        }
        if (!chat) {
            chat = new ChatHistory({
                userId,
                title: message.slice(0, 50),
                messages: []
            });
        }

        writeSSE(res, { type: 'meta', chatId: chat._id.toString(), title: chat.title });

        // ⭐ FIX: Agar freshContext=true hai to history khaali bhejo
        const history = freshContext
            ? []
            : chat.messages.map(m => ({
                role: m.role,
                content: m.content
            }));

        chat.messages.push({ role: 'user', content: message });

        let fullResponse = '';
        try {
            for await (const chunk of streamChat({
                history, // ⭐ saaf history (khaali ya full)
                message,
                mode: mode || 'normal',
                learningContext: learnerSnapshot.learningContext,
            })) {
                fullResponse += chunk;
                writeSSE(res, { type: 'chunk', text: chunk });
            }
        } catch (aiError) {
            console.error('AI stream error:', aiError.message);

            // ⭐ FIX: retryAfter hint ke saath friendly message
            let friendlyMessage = aiError.userMessage || aiError.message;
            let retryAfter = aiError.retryAfter || null;

            if (!aiError.userMessage) {
                if (aiError.message.includes('429')) {
                    friendlyMessage = '⏳ Rate limit reached. Please wait 60 seconds and try again.';
                    retryAfter = 60;
                } else if (aiError.message.includes('503')) {
                    friendlyMessage = '🔄 AI is busy right now. Please try again in a few seconds.';
                    retryAfter = 10;
                }
            }

            writeSSE(res, { type: 'error', message: friendlyMessage, retryAfter });
            res.end();
            return;
        }

        chat.messages.push({ role: 'assistant', content: fullResponse });
        chat.updatedAt = new Date();
        await chat.save();

        writeSSE(res, { type: 'done', chatId: chat._id.toString() });
        res.end();

    } catch (error) {
        console.error('Chat stream error:', error.message);
        if (!res.headersSent) {
            res.status(500).json({ success: false, message: 'Server error' });
        } else {
            writeSSE(res, { type: 'error', message: 'Server error' });
            res.end();
        }
    }
});

// ============================================
// GET /api/ai/chats
// ============================================
router.get('/chats', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const chats = await ChatHistory.find({ userId })
            .select('title isPinned isBookmarked updatedAt messages')
            .sort({ isPinned: -1, updatedAt: -1 })
            .limit(50);

        const formatted = chats.map(c => ({
            id: c._id,
            title: c.title,
            isPinned: c.isPinned,
            isBookmarked: c.isBookmarked,
            updatedAt: c.updatedAt,
            messageCount: c.messages.length,
            preview: c.messages[c.messages.length - 1]?.content?.slice(0, 60) || ''
        }));

        res.json({ success: true, data: formatted });
    } catch (error) {
        console.error('List chats error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// GET /api/ai/chats/:id
// ============================================
router.get('/chats/:id', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const chat = await ChatHistory.findOne({ _id: req.params.id, userId });
        if (!chat) return res.status(404).json({ success: false, message: 'Chat not found' });
        res.json({ success: true, data: chat });
    } catch (error) {
        console.error('Get chat error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// PATCH /api/ai/chats/:id/pin
// ============================================
router.patch('/chats/:id/pin', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const chat = await ChatHistory.findOne({ _id: req.params.id, userId });
        if (!chat) return res.status(404).json({ success: false, message: 'Chat not found' });
        chat.isPinned = !chat.isPinned;
        await chat.save();
        res.json({ success: true, data: { isPinned: chat.isPinned } });
    } catch (error) {
        console.error('Pin chat error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// PATCH /api/ai/chats/:id/bookmark
// ============================================
router.patch('/chats/:id/bookmark', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const chat = await ChatHistory.findOne({ _id: req.params.id, userId });
        if (!chat) return res.status(404).json({ success: false, message: 'Chat not found' });
        chat.isBookmarked = !chat.isBookmarked;
        await chat.save();
        res.json({ success: true, data: { isBookmarked: chat.isBookmarked } });
    } catch (error) {
        console.error('Bookmark chat error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// DELETE /api/ai/chats/:id
// ============================================
router.delete('/chats/:id', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const deleted = await ChatHistory.findOneAndDelete({ _id: req.params.id, userId });
        if (!deleted) return res.status(404).json({ success: false, message: 'Chat not found' });
        res.json({ success: true, message: 'Chat deleted' });
    } catch (error) {
        console.error('Delete chat error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================
// POST /api/ai/quiz/generate
// ============================================
router.post('/quiz/generate', authMiddleware, async (req, res) => {
    try {
        const topic = typeof req.body.topic === 'string' ? req.body.topic.trim() : '';
        const count = req.body.count === undefined ? 5 : Number(req.body.count);
        if (!topic) return res.status(400).json({ success: false, message: 'Topic is required' });
        if (topic.length > 100) {
            return res.status(400).json({ success: false, message: 'Topic must be 100 characters or fewer' });
        }
        if (!Number.isInteger(count) || count < 3 || count > 10) {
            return res.status(400).json({ success: false, message: 'Question count must be between 3 and 10' });
        }

        const learnerSnapshot = await getLearnerSnapshot(req.user.userId);
        const difficulty = selectQuizDifficulty(topic, learnerSnapshot);
        const generatedQuestions = await generateQuizFromTopic({
            topic,
            difficulty,
            count,
        });

        const questions = normalizeGeneratedQuestions(generatedQuestions, { topic, difficulty, count });
        if (!questions) {
            return res.status(503).json({
                success: false,
                message: 'The generated quiz did not pass validation. Please try again.'
            });
        }

        const quiz = await Quiz.create({
            topic,
            description: 'AI-generated C++ practice quiz',
            questions,
            totalQuestions: questions.length,
            isAIGenerated: true,
            createdBy: req.user.userId,
        });

        res.json({
            success: true,
            data: {
                quizId: quiz._id,
                topic: quiz.topic,
                difficulty,
                basedOnPerformance: learnerSnapshot.attemptCount > 0,
                questionCount: questions.length,
            },
        });
    } catch (error) {
        console.error('Quiz generate error:', error.message);

        let friendlyMessage = 'Failed to generate quiz. Please try again.';
        let retryAfter = null;

        if (error.message.includes('429')) {
            friendlyMessage = '⏳ Rate limit reached. Please wait 60 seconds and try again.';
            retryAfter = 60;
        } else if (error.message.includes('503')) {
            friendlyMessage = '🔄 AI is busy right now. Please try again in a few seconds.';
            retryAfter = 10;
        }

        res.status(503).json({ success: false, message: friendlyMessage, retryAfter });
    }
});

// ============================================
// POST /api/ai/examples/stream
// ============================================
router.post('/examples/stream', authMiddleware, async (req, res) => {
    try {
        const { concept, count } = req.body;
        if (!concept) return res.status(400).json({ success: false, message: 'Concept is required' });

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders?.();

        for await (const chunk of generateExamples({ concept, count: count || 3 })) {
            writeSSE(res, { type: 'chunk', text: chunk });
        }
        writeSSE(res, { type: 'done' });
        res.end();
    } catch (error) {
        console.error('Examples stream error:', error.message);
        if (res.headersSent) {
            writeSSE(res, { type: 'error', message: error.message });
            res.end();
        } else {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }
});

// ============================================
// POST /api/ai/review/stream
// ============================================
router.post('/review/stream', authMiddleware, async (req, res) => {
    try {
        const { code, language } = req.body;
        if (!code) return res.status(400).json({ success: false, message: 'Code is required' });

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders?.();

        for await (const chunk of reviewCode({ code, language: language || 'cpp' })) {
            writeSSE(res, { type: 'chunk', text: chunk });
        }
        writeSSE(res, { type: 'done' });
        res.end();
    } catch (error) {
        console.error('Review stream error:', error.message);
        if (res.headersSent) {
            writeSSE(res, { type: 'error', message: error.message });
            res.end();
        } else {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }
});

module.exports = router;