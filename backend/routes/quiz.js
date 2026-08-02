const express = require('express');
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');
const { authMiddleware } = require('../middleware/authMiddleware');
const { adjustDifficulty, assignBadge } = require('../utils/difficultyEngine');

const router = express.Router();

// ============================================
// GET /api/quiz/start?topic=C++
// Start a new quiz session
// ============================================
router.get('/start', authMiddleware, async (req, res) => {
    try {
        const topicQuery = req.query.topic || 'C++';

        // Flexible search: find quiz that contains the topic keyword
        const quiz = await Quiz.findOne({
            topic: { $regex: topicQuery, $options: 'i' }
        });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: `No quiz found for topic: ${topicQuery}`
            });
        }

        // Get first 3 medium-difficulty questions - RANDOM selection
        const mediumQuestions = quiz.questions.filter(q => q.difficulty === 'Intermediate');
        
        if (mediumQuestions.length < 3) {
            return res.status(400).json({
                success: false,
                message: 'Not enough Intermediate questions available'
            });
        }

        // Shuffle and pick 3 random questions
        const shuffledQuestions = [...mediumQuestions].sort(() => Math.random() - 0.5);
        const selectedQuestions = shuffledQuestions.slice(0, 3);

        // Map and shuffle options for each question
        const firstQuestions = selectedQuestions.map(q => ({
            questionId: q._id,
            text: q.text,
            options: [...q.options].sort(() => Math.random() - 0.5),
            concept: q.concept,
            difficulty: q.difficulty
        }));

        res.status(200).json({
            success: true,
            message: 'Quiz started successfully',
            data: {
                quizId: quiz._id,
                topic: quiz.topic,
                totalQuestions: quiz.totalQuestions,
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
        const { quizId, responses } = req.body;

        if (!quizId || !responses || responses.length === 0) {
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

        // Process all responses
        const processedResponses = responses.map(r => ({
            questionId: r.questionId,
            questionText: r.questionText,
            selectedOption: r.selectedOption,
            correctAnswer: r.correctAnswer,
            isCorrect: r.isCorrect,
            concept: r.concept,
            difficulty: r.difficulty
        }));

        // Calculate final score
        const totalQuestions = responses.length;
        const correctAnswers = responses.filter(r => r.isCorrect).length;
        const finalScore = Math.round((correctAnswers / totalQuestions) * 100);

        // Assign badge
        const badgeEarned = assignBadge(finalScore);

        // Save the attempt
        const attempt = new Attempt({
            userId: req.user.userId,
            quizId: quizId,
            topic: quiz.topic,
            responses: processedResponses,
            totalQuestions: totalQuestions,
            correctAnswers: correctAnswers,
            score: finalScore,
            badgeEarned: badgeEarned
        });

        await attempt.save();

        // Update user's badge if it has improved
        const User = require('../models/User');
        const badgeRank = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3 };
        const user = await User.findById(req.user.userId);

        if (!user.badge || badgeRank[badgeEarned] > badgeRank[user.badge]) {
            user.badge = badgeEarned;
            await user.save();
        }

        // Send real-time notifications
        // Check if notifications are enabled
        const fs = require('fs');
        const path = require('path');
        const settingsPath = path.join(__dirname, '..', 'data', 'settings.json');
        let enableNotifications = true;

        if (fs.existsSync(settingsPath)) {
            const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
            enableNotifications = settings.enableNotifications !== false;
        }

        const sendNotification = req.app.get('sendNotification');
        if (sendNotification && enableNotifications) {
            await sendNotification(req.user.userId, {
                message: `Quiz completed! You scored ${finalScore}% and earned the ${badgeEarned} badge.`,
                type: 'quiz_completed',
                relatedId: attempt._id
            });

            if (!user.badge || badgeRank[badgeEarned] > badgeRank[user.badge]) {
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
                badgeEarned: badgeEarned,
                correctAnswers: correctAnswers,
                totalQuestions: totalQuestions,
                responses: processedResponses,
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