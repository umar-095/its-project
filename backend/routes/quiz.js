const express = require('express');
const mongoose = require('mongoose');
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');
const { authMiddleware } = require('../middleware/authMiddleware');
const { adjustDifficulty, assignBadge, calculateRecentAverage, getBadgeRank } = require('../utils/difficultyEngine');
const { readSettings } = require('../utils/settingsStore');

const router = express.Router();

// ============================================
// GET /api/quiz/start?topic=C++
// Start a new quiz session
// ============================================
router.get('/start', authMiddleware, async (req, res) => {
    try {
        const requestedQuizId = req.query.quizId;
        let quiz;
        if (requestedQuizId) {
            if (!mongoose.Types.ObjectId.isValid(String(requestedQuizId))) {
                return res.status(400).json({ success: false, message: 'Invalid quiz ID' });
            }
            quiz = await Quiz.findOne({
                _id: requestedQuizId,
                isAIGenerated: true,
                createdBy: req.user.userId,
            });
        } else {
            const topicQuery = req.query.topic || 'C++';
            quiz = await Quiz.findOne({
                isAIGenerated: { $ne: true },
                topic: { $regex: topicQuery, $options: 'i' }
            });
        }

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: requestedQuizId
                    ? 'Generated quiz not found'
                    : `No quiz found for topic: ${req.query.topic || 'C++'}`
            });
        }

        // Generated quizzes use their own difficulty; seeded quizzes start at Intermediate.
        const startingQuestions = quiz.isAIGenerated
            ? quiz.questions
            : quiz.questions.filter(q => q.difficulty === 'Intermediate');
        
        if (startingQuestions.length < 3) {
            return res.status(400).json({
                success: false,
                message: quiz.isAIGenerated
                    ? 'Not enough generated questions available'
                    : 'Not enough Intermediate questions available'
            });
        }

        // Shuffle and pick 3 random questions
        const shuffledQuestions = [...startingQuestions].sort(() => Math.random() - 0.5);
        const selectedQuestions = shuffledQuestions.slice(0, 3);

        // Map and shuffle options for each question
        const firstQuestions = selectedQuestions.map(q => ({
            questionId: q._id,
            text: q.text,
            options: [...q.options].sort(() => Math.random() - 0.5),
            concept: q.concept,
            difficulty: q.difficulty
        }));
        const configuredQuestionCount = quiz.isAIGenerated
            ? quiz.questions.length
            : Math.min(readSettings().maxQuestions, quiz.questions.length);

        res.status(200).json({
            success: true,
            message: 'Quiz started successfully',
            data: {
                quizId: quiz._id,
                topic: quiz.topic,
                totalQuestions: configuredQuestionCount,
                isAIGenerated: quiz.isAIGenerated,
                questions: firstQuestions,
                currentQuestionIndex: 0
            }
        });

    } catch (error) {
        console.error('Start quiz error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while starting quiz'
        });
    }
});

// ============================================
// POST /api/quiz/evaluate
// Evaluate one answer and return next question
// ============================================
router.post('/evaluate', authMiddleware, async (req, res) => {
    try {
        const { quizId, questionId, selectedOption, currentScore, questionsAnswered } = req.body;

        // Validate input
        if (!quizId || !questionId || !selectedOption) {
            return res.status(400).json({
                success: false,
                message: 'Please provide quizId, questionId, and selectedOption'
            });
        }

        // Find the quiz and question
        const quiz = await Quiz.findById(quizId);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }
        if (quiz.isAIGenerated && String(quiz.createdBy) !== String(req.user.userId)) {
            return res.status(404).json({ success: false, message: 'Quiz not found' });
        }

        // Find the specific question
        const question = quiz.questions.id(questionId);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: 'Question not found'
            });
        }

        // Check if answer is correct
        const isCorrect = question.correctAnswer.trim() === selectedOption.trim();

        // Calculate new score
        const totalAnswered = (questionsAnswered || 0) + 1;
        const correctPoints = isCorrect ? 1 : 0;
        const newCorrectAnswers = Math.round(((currentScore || 0) * (totalAnswered - 1) / 100) + correctPoints);
        const newScore = Math.round((newCorrectAnswers / totalAnswered) * 100);

        // Get next difficulty using our engine
        const nextDifficulty = adjustDifficulty(newScore, totalAnswered);

        // Find next question of that difficulty (excluding already answered)
        const answeredIds = req.body.answeredIds || [];
        answeredIds.push(questionId);

        // Get available questions of target difficulty
        let availableQuestions = quiz.questions.filter(q =>
            q.difficulty === nextDifficulty && !answeredIds.includes(q._id.toString())
        );

        // Fallback: if no question of target difficulty, try other difficulties
        if (availableQuestions.length === 0) {
            const difficulties = ['Intermediate', 'Beginner', 'Advanced'];
            for (const diff of difficulties) {
                availableQuestions = quiz.questions.filter(q =>
                    q.difficulty === diff && !answeredIds.includes(q._id.toString())
                );
                if (availableQuestions.length > 0) break;
            }
        }

        // Pick a random question from available ones
        const nextQuestion = availableQuestions.length > 0 
            ? availableQuestions[Math.floor(Math.random() * availableQuestions.length)]
            : null;

        // Build response for this question
        const questionResponse = {
            questionId: question._id,
            text: question.text,
            selectedOption: selectedOption,
            correctAnswer: question.correctAnswer,
            isCorrect: isCorrect,
            concept: question.concept,
            difficulty: question.difficulty
        };

        // Return result
        res.status(200).json({
            success: true,
            data: {
                currentQuestion: questionResponse,
                isCorrect: isCorrect,
                newScore: newScore,
                questionsAnswered: totalAnswered,
                nextQuestion: nextQuestion ? {
                    questionId: nextQuestion._id,
                    text: nextQuestion.text,
                    options: [...nextQuestion.options].sort(() => Math.random() - 0.5),
                    concept: nextQuestion.concept,
                    difficulty: nextQuestion.difficulty
                } : null,
                isLastQuestion: !nextQuestion
            }
        });

    } catch (error) {
        console.error('Evaluate answer error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while evaluating answer'
        });
    }
});

// ============================================
// POST /api/quiz/finish
// Complete the quiz, calculate score, assign badge
// ============================================
router.post('/finish', authMiddleware, async (req, res) => {
    try {
        const { quizId, responses, timeTaken } = req.body;

        if (!quizId || !Array.isArray(responses) || responses.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide quizId and responses array'
            });
        }

        // Find the quiz
        const quiz = await Quiz.findById(quizId);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }
        if (quiz.isAIGenerated && String(quiz.createdBy) !== String(req.user.userId)) {
            return res.status(404).json({ success: false, message: 'Quiz not found' });
        }

        if (Object.prototype.hasOwnProperty.call(req.body, 'timeTaken') &&
            (!Number.isSafeInteger(timeTaken) || timeTaken < 0)) {
            return res.status(400).json({ success: false, message: 'timeTaken must be a non-negative integer' });
        }

        if (responses.length > quiz.questions.length) {
            return res.status(400).json({ success: false, message: 'Too many quiz responses' });
        }

        const answeredQuestionIds = new Set();
        const processedResponses = [];
        for (const response of responses) {
            if (!response || typeof response !== 'object' || Array.isArray(response)) {
                return res.status(400).json({ success: false, message: 'Invalid quiz response' });
            }
            const questionId = String(response.questionId || '');
            const selectedOption = String(response.selectedOption || '');
            const question = quiz.questions.id(questionId);

            if (!question || !selectedOption || !question.options.some(option => option.trim() === selectedOption.trim())) {
                return res.status(400).json({ success: false, message: 'Invalid question or answer in quiz responses' });
            }
            if (answeredQuestionIds.has(questionId)) {
                return res.status(400).json({ success: false, message: 'Duplicate question in quiz responses' });
            }
            answeredQuestionIds.add(questionId);

            processedResponses.push({
                questionId: question._id,
                questionText: question.text,
                selectedOption,
                options: [...question.options],
                correctAnswer: question.correctAnswer,
                isCorrect: question.correctAnswer.trim() === selectedOption.trim(),
                concept: question.concept,
                difficulty: question.difficulty
            });
        }

        // Calculate final score
        const totalQuestions = processedResponses.length;
        const correctAnswers = processedResponses.filter(r => r.isCorrect).length;
        const finalScore = Math.round((correctAnswers / totalQuestions) * 100);
        const recordedTimeTaken = timeTaken === undefined ? 0 : timeTaken;

        const recentAttempts = await Attempt.find({ userId: req.user.userId })
            .sort({ completedAt: -1 })
            .limit(4)
            .select('score');
        const recentScores = [finalScore, ...recentAttempts.map(attempt => attempt.score)];
        const recentAverageScore = calculateRecentAverage(recentScores);
        const badgeEarned = assignBadge(recentAverageScore);

        // Save the attempt
        const attempt = new Attempt({
            userId: req.user.userId,
            quizId: quizId,
            topic: quiz.topic,
            responses: processedResponses,
            totalQuestions: totalQuestions,
            correctAnswers: correctAnswers,
            score: finalScore,
            badgeEarned: badgeEarned,
            timeTaken: recordedTimeTaken
        });

        await attempt.save();

        // Update user's badge if it has improved
        const User = require('../models/User');
        const user = await User.findById(req.user.userId);
        const badgeUpgraded = !user.badge || getBadgeRank(badgeEarned) > getBadgeRank(user.badge);

        if (user.badge !== badgeEarned) {
            user.badge = badgeEarned;
            await user.save();
        }

        // Send real-time notifications
        // Check if notifications are enabled
        const enableNotifications = readSettings().enableNotifications;

        const sendNotification = req.app.get('sendNotification');
        if (sendNotification && enableNotifications) {
            await sendNotification(req.user.userId, {
                message: `Quiz completed with ${finalScore}%. Your average across the last ${recentScores.length} quizzes is ${recentAverageScore}%, so your current badge is ${badgeEarned}.`,
                type: 'quiz_completed',
                relatedId: attempt._id
            });

            if (badgeUpgraded) {
                await sendNotification(req.user.userId, {
                    message: `🎉 Congratulations! Your badge has been upgraded to ${badgeEarned}!`,
                    type: 'badge_upgrade',
                    relatedId: attempt._id
                });
            }
        }

        // Return final result
        res.status(200).json({
            success: true,
            data: {
                attemptId: attempt._id,
                score: finalScore,
                recentAverageScore,
                badgeEarned: badgeEarned,
                correctAnswers: correctAnswers,
                totalQuestions: totalQuestions,
                responses: processedResponses,
                timeTaken: attempt.timeTaken,
                completedAt: attempt.completedAt
            }
        });

    } catch (error) {
        console.error('Finish quiz error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while finishing quiz'
        });
    }
});

module.exports = router;