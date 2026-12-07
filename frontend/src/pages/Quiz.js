import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiPlay, FiZap, FiTarget, FiClock,
    FiCpu, FiChevronRight, FiCheckCircle,
    FiAlertTriangle, FiHome, FiAward,
    FiArrowLeft, FiBookOpen
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { quizAPI, settingsAPI } from '../services/api';
import { toast } from 'react-toastify';

const Quiz = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const generatedQuizId = searchParams.get('quizId');
    const isDark = theme === 'dark';

    // Quiz state
    const [quizStarted, setQuizStarted] = useState(false);
    const [quizFinished, setQuizFinished] = useState(false);
    const [quizId, setQuizId] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [selectedOption, setSelectedOption] = useState(null);
    const [score, setScore] = useState(0);
    const [questionsAnswered, setQuestionsAnswered] = useState(0);
    const [answeredIds, setAnsweredIds] = useState([]);
    const [responses, setResponses] = useState([]);
    const [isCorrect, setIsCorrect] = useState(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [finalResult, setFinalResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [totalQuestions, setTotalQuestions] = useState(null);
    const [settingsLoading, setSettingsLoading] = useState(true);
    
    // New state for confirmations
    const [showExitConfirm, setShowExitConfirm] = useState(false);
    const [timer, setTimer] = useState(0);
    const [timerInterval, setTimerInterval] = useState(null);

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        primary: '#2563EB',
        teal: '#0D9488',
        success: '#059669',
        error: '#EF4444',
        gold: '#D97706',
        rose: '#EC4899',
        purple: '#7C3AED',
        warning: '#F59E0B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
    };

    // ============================================================
    // CUSTOM NAVIGATION BLOCKER - Replaces useBlocker
    // ============================================================
    useEffect(() => {
        // Handle browser refresh/close
        const handleBeforeUnload = (e) => {
            if (quizStarted && !quizFinished && responses.length > 0) {
                e.preventDefault();
                e.returnValue = 'You have unfinished quiz progress. Are you sure you want to leave?';
                return e.returnValue;
            }
        };

        // Handle internal navigation
        const handlePopState = (e) => {
            if (quizStarted && !quizFinished && responses.length > 0) {
                const confirmLeave = window.confirm(
                    '⚠️ You have unfinished quiz progress. Your answers will be lost if you leave. Are you sure you want to continue?'
                );
                if (!confirmLeave) {
                    // Push state back to prevent navigation
                    window.history.pushState(null, '', window.location.pathname);
                }
            }
        };

        // Save original pushState and replaceState
        const originalPushState = window.history.pushState;
        const originalReplaceState = window.history.replaceState;

        // Override pushState to intercept navigation attempts
        window.history.pushState = function (...args) {
            if (quizStarted && !quizFinished && responses.length > 0) {
                const confirmLeave = window.confirm(
                    '⚠️ You have unfinished quiz progress. Your answers will be lost if you leave. Are you sure you want to continue?'
                );
                if (!confirmLeave) {
                    return;
                }
            }
            originalPushState.apply(window.history, args);
            window.dispatchEvent(new Event('popstate'));
        };

        window.history.replaceState = function (...args) {
            if (quizStarted && !quizFinished && responses.length > 0) {
                const confirmLeave = window.confirm(
                    '⚠️ You have unfinished quiz progress. Your answers will be lost if you leave. Are you sure you want to continue?'
                );
                if (!confirmLeave) {
                    return;
                }
            }
            originalReplaceState.apply(window.history, args);
            window.dispatchEvent(new Event('popstate'));
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        window.addEventListener('popstate', handlePopState);

        // Also intercept link clicks inside the app
        const handleLinkClick = (e) => {
            const target = e.target.closest('a');
            if (target && target.href && target.href.startsWith(window.location.origin)) {
                if (quizStarted && !quizFinished && responses.length > 0) {
                    const confirmLeave = window.confirm(
                        '⚠️ You have unfinished quiz progress. Your answers will be lost if you leave. Are you sure you want to continue?'
                    );
                    if (!confirmLeave) {
                        e.preventDefault();
                        e.stopPropagation();
                        return false;
                    }
                }
            }
        };

        document.addEventListener('click', handleLinkClick);

        // Cleanup
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            window.removeEventListener('popstate', handlePopState);
            document.removeEventListener('click', handleLinkClick);
            window.history.pushState = originalPushState;
            window.history.replaceState = originalReplaceState;
        };
    }, [quizStarted, quizFinished, responses]);

    // Fetch the admin-selected question count before presenting the regular quiz.
    useEffect(() => {
        if (generatedQuizId) {
            setSettingsLoading(false);
            return;
        }

        const fetchSettings = async () => {
            try {
                const response = await settingsAPI.getPublic();
                const configuredCount = response.data?.data?.maxQuestions;
                if (response.data?.success && [15, 30, 50].includes(configuredCount)) {
                    setTotalQuestions(configuredCount);
                } else {
                    throw new Error('The configured quiz question count is invalid.');
                }
            } catch (error) {
                toast.error('Could not load the quiz question setting. The server will confirm the count when the quiz starts.');
            } finally {
                setSettingsLoading(false);
            }
        };
        fetchSettings();
    }, [generatedQuizId]);

    // Timer
    useEffect(() => {
        if (quizStarted && !quizFinished) {
            const interval = setInterval(() => {
                setTimer(prev => prev + 1);
            }, 1000);
            setTimerInterval(interval);
            return () => {
                if (interval) clearInterval(interval);
            };
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [quizStarted, quizFinished]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const startQuiz = async () => {
        setLoading(true);
        try {
            const response = await quizAPI.start(
                generatedQuizId ? { quizId: generatedQuizId } : { topic: 'C++' }
            );
            const data = response.data.data;
            const questionCount = Number(data.totalQuestions);
            if (!Number.isInteger(questionCount) || questionCount < 1 || !data.questions?.length) {
                throw new Error('The quiz start response did not include a valid question count.');
            }
            setQuizId(data.quizId);
            setCurrentQuestion(data.questions[0]);
            setTotalQuestions(questionCount);
            setQuizStarted(true);
            if (data.isAIGenerated) {
                toast.info(`Starting your AI-generated quiz: ${data.topic}`);
                toast.warning('AI-generated questions and answer keys may contain errors; review them critically.');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Failed to start quiz. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // This function handles both normal completion AND early exit
    const finishQuiz = async (allResponses, isEarlyExit = false) => {
        // Check if any questions were answered
        if (allResponses.length === 0) {
            // No questions answered - just show message and navigate
            setQuizFinished(true);
            if (isEarlyExit) {
                toast.info('No progress to save. You haven\'t answered any questions yet.');
            }
            // Navigate to dashboard after a short delay
            setTimeout(() => {
                navigate('/dashboard');
            }, 1500);
            return;
        }

        setLoading(true);
        try {
            const response = await quizAPI.finish({ 
                quizId: quizId, 
                responses: allResponses,
                timeTaken: timer
            });
            if (response.data.success) {
                setFinalResult(response.data.data);
                setQuizFinished(true);
                if (timerInterval) clearInterval(timerInterval);
                if (isEarlyExit) {
                    toast.warning('Quiz exited early. Results are based on attempted questions.');
                } else {
                    toast.success('Quiz completed! 🎉');
                }
            }
        } catch (error) {
            toast.error('Error finishing quiz');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = async () => {
        if (!selectedOption || showFeedback) return;

        const newAnswered = questionsAnswered + 1;
        const updatedAnsweredIds = [...answeredIds, currentQuestion.questionId];

        try {
            const evalResponse = await quizAPI.evaluate({
                quizId: quizId,
                questionId: currentQuestion.questionId,
                selectedOption: selectedOption,
                currentScore: score,
                questionsAnswered: questionsAnswered,
                answeredIds: answeredIds,
            });

            const evalData = evalResponse.data.data;
            const isAnswerCorrect = evalData.currentQuestion.isCorrect;
            const correctAnswer = evalData.currentQuestion.correctAnswer;
            
            setCurrentQuestion(prev => ({
                ...prev,
                correctAnswer: correctAnswer,
            }));

            setIsCorrect(isAnswerCorrect);
            setShowFeedback(true);

            setScore(evalData.newScore);

            const response = {
                questionId: currentQuestion.questionId,
                questionText: currentQuestion.text,
                selectedOption: selectedOption,
                correctAnswer: correctAnswer,
                isCorrect: isAnswerCorrect,
                concept: currentQuestion.concept,
                difficulty: currentQuestion.difficulty,
            };

            const updatedResponses = [...responses, response];
            setResponses(updatedResponses);

            setTimeout(() => {
                setShowFeedback(false);
                setSelectedOption(null);
                setIsCorrect(null);
                setQuestionsAnswered(newAnswered);
                setAnsweredIds(updatedAnsweredIds);

                // Check if all questions are answered OR no more questions from backend
                if (newAnswered >= totalQuestions || evalData.isLastQuestion || !evalData.nextQuestion) {
                    // All questions completed - auto finish WITHOUT early exit flag
                    finishQuiz(updatedResponses, false);
                } else if (evalData.nextQuestion) {
                    setCurrentQuestion(evalData.nextQuestion);
                } else {
                    // Fallback: auto finish
                    finishQuiz(updatedResponses, false);
                }
            }, 1500);

        } catch (error) {
            toast.error('Error evaluating answer');
            setShowFeedback(false);
            setSelectedOption(null);
            setIsCorrect(null);
        }
    };

    const handleExitQuiz = () => {
        setShowExitConfirm(true);
    };

    const confirmExit = () => {
        setShowExitConfirm(false);
        if (timerInterval) clearInterval(timerInterval);
        // Finish quiz with whatever answers they have - early exit
        finishQuiz(responses, true);
    };

    const getDifficultyColor = (difficulty) => {
        if (difficulty === 'Beginner') return '#059669';
        if (difficulty === 'Intermediate') return '#D97706';
        return '#EF4444';
    };

    const badgeConfig = {
        'Beginner': { icon: '🌱', color: '#059669' },
        'Intermediate': { icon: '⭐', color: '#D97706' },
        'Advanced': { icon: '👑', color: '#2563EB' },
    };

    // Welcome screen
    if (!quizStarted && !quizFinished) {
        return (
            <div style={{ minHeight: '100vh', background: colors.bg }}>
                <Navbar />
                <div style={{ maxWidth: '700px', margin: '0 auto', padding: '60px 24px', textAlign: 'center' }}>
                    
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, type: 'spring' }}
                    >
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ duration: 0.5, delay: 0.2, type: 'spring' }}
                            style={{
                                width: '100px', height: '100px', borderRadius: '26px',
                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 28px', boxShadow: '0 20px 50px rgba(37,99,235,0.35)',
                            }}
                        >
                            <FiZap size={44} color="#fff" />
                        </motion.div>

                        <h1 style={{ fontSize: '38px', fontWeight: 900, color: colors.text, marginBottom: '10px', letterSpacing: '-0.5px' }}>
                            C++ Adaptive Quiz
                        </h1>
                        <p style={{ fontSize: '17px', color: colors.textSecondary, marginBottom: '6px', lineHeight: 1.6 }}>
                            {generatedQuizId
                                ? 'Your generated quiz uses its own question count.'
                                : settingsLoading
                                    ? 'Loading the configured question count...'
                                    : totalQuestions
                                        ? `Test your C++ programming knowledge with ${totalQuestions} questions`
                                        : 'The server will confirm the question count when the quiz starts.'}
                        </p>
                        <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '40px', opacity: 0.8 }}>
                            Difficulty adapts in real‑time based on your performance
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '40px' }}
                    >
                        {[
                            { icon: <FiTarget size={22} />, label: 'Adaptive', desc: 'Difficulty adjusts', color: '#2563EB' },
                            { icon: <FiCpu size={22} />, label: 'Adaptive', desc: 'Server-checked answers', color: '#0D9488' },
                            {
                                icon: <FiClock size={22} />,
                                label: generatedQuizId ? 'Generated quiz' : totalQuestions ? `${totalQuestions} Questions` : 'Question count',
                                desc: generatedQuizId ? 'Count confirmed on start' : totalQuestions ? `~${Math.round(totalQuestions * 0.67)} minutes` : 'Confirmed by the server',
                                color: '#D97706'
                            },
                        ].map((feat, i) => (
                            <div key={i} style={{ background: colors.surface, borderRadius: '18px', padding: '20px 16px', border: `1px solid ${colors.border}`, textAlign: 'center' }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${feat.color}15`, color: feat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                                    {feat.icon}
                                </div>
                                <p style={{ fontSize: '14px', fontWeight: 700, color: colors.text }}>{feat.label}</p>
                                <p style={{ fontSize: '12px', color: colors.textSecondary }}>{feat.desc}</p>
                            </div>
                        ))}
                    </motion.div>

                    <motion.button
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                        whileHover={{ scale: 1.04, boxShadow: '0 15px 40px rgba(37,99,235,0.4)' }} whileTap={{ scale: 0.96 }}
                        onClick={startQuiz} disabled={loading || settingsLoading}
                        style={{ padding: '18px 42px', background: 'linear-gradient(135deg, #2563EB, #0D9488)', color: '#FFFFFF', border: 'none', borderRadius: '16px', fontSize: '18px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif", display: 'inline-flex', alignItems: 'center', gap: '12px', boxShadow: '0 12px 35px rgba(37,99,235,0.3)' }}
                    >
                        {loading ? (
                            <><div style={{ width: '22px', height: '22px', border: '3px solid rgba(255,255,255,0.3)', borderTop: '3px solid #fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Loading...</>
                        ) : (
                            <><FiPlay size={22} /> {settingsLoading ? 'Loading Settings...' : 'Start Quiz'}</>
                        )}
                    </motion.button>

                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
                        style={{ marginTop: '24px', fontSize: '13px', color: colors.textSecondary, opacity: 0.6 }}>
                        Answer all questions to complete the quiz. You can exit early but results will be based on attempted questions.
                    </motion.p>
                </div>
            </div>
        );
    }

    // Result screen - Shows for BOTH complete and early exit
    if (quizFinished && finalResult) {
        const badge = badgeConfig[finalResult.badgeEarned];
        const scorePercent = finalResult.score;
        const timeString = formatTime(timer);
        const isComplete = finalResult.totalQuestions === finalResult.attemptedQuestions;
        
        return (
            <div style={{ minHeight: '100vh', background: colors.bg }}>
                <Navbar />
                <div style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 24px' }}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, type: 'spring' }}
                        style={{
                            background: colors.surface,
                            borderRadius: '24px',
                            padding: '40px 32px',
                            border: `1px solid ${colors.border}`,
                            textAlign: 'center',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                        }}
                    >
                        {/* Status Badge */}
                        <div style={{
                            display: 'inline-block',
                            padding: '4px 16px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: 600,
                            marginBottom: '16px',
                            background: isComplete ? `${colors.success}15` : `${colors.warning}15`,
                            color: isComplete ? colors.success : colors.warning,
                        }}>
                            {isComplete ? '✅ Quiz Complete!' : '⚠️ Quiz Exited Early'}
                        </div>

                        {/* Thank You Message */}
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
                            style={{
                                width: '80px', height: '80px',
                                borderRadius: '50%',
                                background: scorePercent >= 80 ? colors.success : scorePercent >= 50 ? colors.warning : colors.error,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 20px',
                                fontSize: '40px',
                            }}
                        >
                            {scorePercent >= 80 ? '🏆' : scorePercent >= 50 ? '🎯' : '💪'}
                        </motion.div>

                        <h1 style={{ 
                            fontSize: '28px', 
                            fontWeight: 800, 
                            color: colors.text, 
                            marginBottom: '8px'
                        }}>
                            {scorePercent >= 80 ? 'Excellent Work! 🎉' : 
                             scorePercent >= 50 ? 'Good Effort! Keep Going! ⭐' : 
                             'Great Try! Practice Makes Perfect! 💪'}
                        </h1>
                        
                        <p style={{ 
                            fontSize: '16px', 
                            color: colors.textSecondary, 
                            marginBottom: '24px'
                        }}>
                            {scorePercent >= 80 ? 'You have demonstrated outstanding C++ knowledge!' :
                             scorePercent >= 50 ? 'You are on the right track! Keep learning!' :
                             'Don\'t give up! Review the concepts and try again.'}
                        </p>

                        {/* Results Grid */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                            gap: '12px',
                            marginBottom: '24px',
                        }}>
                            {[
                                { icon: <FiTarget size={18} />, label: 'Score', value: `${finalResult.score}%`, color: colors.teal },
                                { icon: <FiCheckCircle size={18} />, label: 'Correct', value: `${finalResult.correctAnswers}/${finalResult.totalQuestions}`, color: colors.success },
                                { icon: <FiClock size={18} />, label: 'Time Taken', value: timeString, color: colors.gold },
                                { icon: <FiAward size={18} />, label: 'Badge', value: finalResult.badgeEarned, color: badge?.color || colors.purple },
                            ].map((stat, i) => (
                                <div
                                    key={i}
                                    style={{
                                        background: colors.bg,
                                        borderRadius: '12px',
                                        padding: '14px',
                                        border: `1px solid ${colors.border}`,
                                    }}
                                >
                                    <span style={{ color: stat.color, fontSize: '20px' }}>{stat.icon}</span>
                                    <p style={{ fontSize: '22px', fontWeight: 700, color: colors.text, marginTop: '4px' }}>
                                        {stat.value}
                                    </p>
                                    <p style={{ fontSize: '11px', color: colors.textMuted }}>{stat.label}</p>
                                </div>
                            ))}
                        </div>

                        {/* Answer Review */}
                        {finalResult.responses && finalResult.responses.length > 0 && (
                            <div style={{ marginBottom: '24px', textAlign: 'left' }}>
                                <h3 style={{ fontSize: '14px', fontWeight: 700, color: colors.text, marginBottom: '10px' }}>
                                    Answer Review ({finalResult.responses.length} attempted)
                                </h3>
                                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                    {finalResult.responses.map((answer, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                padding: '10px 12px',
                                                borderRadius: '8px',
                                                marginBottom: '6px',
                                                background: answer.isCorrect ? `${colors.success}10` : `${colors.error}10`,
                                                border: `1px solid ${answer.isCorrect ? colors.success : colors.error}30`,
                                                fontSize: '13px',
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ color: answer.isCorrect ? colors.success : colors.error }}>
                                                    {answer.isCorrect ? '✅' : '❌'}
                                                </span>
                                                <span style={{ color: colors.text, fontWeight: 500 }}>
                                                    Q{index + 1}
                                                </span>
                                                <span style={{ color: colors.textSecondary, flex: 1 }}>
                                                    {answer.questionText?.substring(0, 40)}...
                                                </span>
                                            </div>
                                            {!answer.isCorrect && (
                                                <motion.button
                                                    whileHover={{ scale: 1.03 }}
                                                    whileTap={{ scale: 0.97 }}
                                                    onClick={() => navigate(`/aitutor?q=${encodeURIComponent(
                                                        `Explain this C++ question in detail and why "${answer.correctAnswer}" is the correct answer.\n\nQuestion: ${answer.questionText}\nMy answer: ${answer.selectedOption}\nCorrect answer: ${answer.correctAnswer}`
                                                    )}`)}
                                                    style={{
                                                        padding: '6px 14px',
                                                        background: 'linear-gradient(135deg, #7C3AED, #EC4899)',
                                                        color: '#FFFFFF',
                                                        border: 'none',
                                                        borderRadius: '8px',
                                                        fontSize: '11px',
                                                        fontWeight: 700,
                                                        cursor: 'pointer',
                                                        fontFamily: "'Inter', sans-serif",
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '5px',
                                                        marginTop: '8px',
                                                    }}
                                                >
                                                    <FiCpu size={12} /> Explain with AI
                                                </motion.button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                            <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => {
                                    setQuizStarted(false);
                                    setQuizFinished(false);
                                    setFinalResult(null);
                                    setScore(0);
                                    setQuestionsAnswered(0);
                                    setAnsweredIds([]);
                                    setResponses([]);
                                    setTimer(0);
                                    navigate('/quiz');
                                }}
                                style={{
                                    padding: '14px 28px',
                                    background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '14px',
                                    fontSize: '15px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                }}
                            >
                                <FiPlay size={18} /> Retry Quiz
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => navigate(`/learn-practice?quizId=${quizId}`, { state: { questions: finalResult?.responses || [] } })}
                                style={{
                                    padding: '14px 28px',
                                    background: colors.surface,
                                    color: colors.text,
                                    border: `1px solid ${colors.border}`,
                                    borderRadius: '14px',
                                    fontSize: '15px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                }}
                            >
                                <FiBookOpen size={18} /> View Detailed Explanation
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => navigate('/dashboard')}
                                style={{
                                    padding: '14px 28px',
                                    background: colors.surface,
                                    color: colors.text,
                                    border: `1px solid ${colors.border}`,
                                    borderRadius: '14px',
                                    fontSize: '15px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                }}
                            >
                                <FiHome size={18} /> Dashboard
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </div>
        );
    }

    // Quiz in progress
    const progressPercent = Math.min((questionsAnswered / totalQuestions) * 100, 100);
    const isAllAnswered = questionsAnswered >= totalQuestions;

    return (
        <div className="quiz-live-shell" style={{ background: colors.bg }}>
            <Navbar />

            {/* Exit Confirmation Modal */}
            <AnimatePresence>
                {showExitConfirm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0,0,0,0.7)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 1000,
                            padding: '20px',
                        }}
                        onClick={() => setShowExitConfirm(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            style={{
                                background: colors.surface,
                                borderRadius: '20px',
                                padding: '32px',
                                maxWidth: '440px',
                                width: '100%',
                            }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                <div style={{
                                    width: '64px', height: '64px',
                                    borderRadius: '50%',
                                    background: `${colors.warning}20`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 16px',
                                    fontSize: '32px',
                                }}>
                                    <FiAlertTriangle color={colors.warning} />
                                </div>
                                <h3 style={{ fontSize: '20px', fontWeight: 700, color: colors.text, marginBottom: '8px' }}>
                                    Exit Quiz?
                                </h3>
                                <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: 1.6 }}>
                                    You have answered <strong>{questionsAnswered}</strong> of <strong>{totalQuestions}</strong> questions.
                                    <br />
                                    {responses.length === 0 ? (
                                        <span style={{ color: colors.gold, fontWeight: 600 }}>
                                            ℹ️ You haven't answered any questions yet. No progress will be saved.
                                        </span>
                                    ) : (
                                        <span style={{ color: colors.gold, fontWeight: 600 }}>
                                            ⚠️ You will see results based on your attempted questions.
                                        </span>
                                    )}
                                </p>
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setShowExitConfirm(false)}
                                    style={{
                                        flex: 1,
                                        padding: '12px',
                                        background: colors.bg,
                                        color: colors.text,
                                        border: `1px solid ${colors.border}`,
                                        borderRadius: '10px',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        fontFamily: "'Inter', sans-serif",
                                    }}
                                >
                                    Continue Quiz
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={confirmExit}
                                    style={{
                                        flex: 1,
                                        padding: '12px',
                                        background: colors.rose,
                                        color: '#FFFFFF',
                                        border: 'none',
                                        borderRadius: '10px',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        fontFamily: "'Inter', sans-serif",
                                    }}
                                >
                                    {responses.length === 0 ? 'Yes, Exit' : 'Yes, Exit & Show Results'}
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <main className="quiz-live-main">
            <div className="quiz-live-layout">
                
                {/* Quiz Header with Exit Button */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'clamp(6px, 1.5vh, 14px)',
                }}>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleExitQuiz}
                        style={{
                            padding: '6px 14px',
                            background: `${colors.rose}15`,
                            color: colors.rose,
                            border: `1px solid ${colors.rose}30`,
                            borderRadius: '10px',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontFamily: "'Inter', sans-serif",
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'all 0.3s ease',
                        }}
                        onMouseEnter={(e) => { e.target.style.background = `${colors.rose}25`; }}
                        onMouseLeave={(e) => { e.target.style.background = `${colors.rose}15`; }}
                    >
                        <FiArrowLeft size={14} /> Exit
                    </motion.button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: colors.textSecondary }}>
                            <FiClock size={14} style={{ display: 'inline', marginRight: '4px' }} />
                            {formatTime(timer)}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: colors.primary }}>
                            Score: {Math.round(score)}%
                        </span>
                    </div>
                </div>

                {/* Progress Bar */}
                <motion.div initial={{ opacity: 1, y: 0 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 'clamp(8px, 1.8vh, 16px)', flexShrink: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: colors.textSecondary }}>
                            Completed {questionsAnswered} of {totalQuestions}
                            {isAllAnswered && <span style={{ color: colors.success, marginLeft: '8px' }}>✅ Complete!</span>}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: colors.primary }}>
                            {isAllAnswered ? 'Complete' : `Question ${questionsAnswered + 1}`} · {Math.round(progressPercent)}%
                        </span>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: colors.border, borderRadius: '4px', overflow: 'hidden' }}>
                        <motion.div 
                            style={{ 
                                height: '100%', 
                                borderRadius: '4px', 
                                background: isAllAnswered ? colors.success : 'linear-gradient(90deg, #2563EB, #0D9488)'
                            }} 
                            initial={{ width: 0 }} 
                            animate={{ width: `${progressPercent}%` }} 
                            transition={{ duration: 0.5 }} 
                        />
                    </div>
                </motion.div>

                {/* Question Card */}
                <motion.div className="quiz-live-card" key={currentQuestion?.questionId} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}
                    style={{ background: colors.surface, borderRadius: '24px', padding: 'clamp(12px, 3vh, 28px) clamp(14px, 3vw, 28px)', border: `1px solid ${colors.border}`, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <span style={{ padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, background: `${getDifficultyColor(currentQuestion?.difficulty)}15`, color: getDifficultyColor(currentQuestion?.difficulty) }}>{currentQuestion?.difficulty}</span>
                        <span style={{ padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, background: `${colors.primary}15`, color: colors.primary, textTransform: 'capitalize' }}>{currentQuestion?.concept}</span>
                    </div>

                    <h2 style={{ fontSize: 'clamp(16px, 2.2vh, 20px)', fontWeight: 700, color: colors.text, marginBottom: 'clamp(10px, 2vh, 20px)', lineHeight: 1.45 }}>{currentQuestion?.text}</h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {currentQuestion?.options?.map((option, i) => {
                            let optionStyle = { padding: 'clamp(8px, 1.6vh, 14px) clamp(10px, 2vw, 18px)', borderRadius: '14px', border: `2px solid ${colors.border}`, background: colors.surface, cursor: 'pointer', fontSize: 'clamp(13px, 1.7vh, 15px)', fontFamily: "'Inter', sans-serif", color: colors.text, textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.2s ease' };
                            if (showFeedback) {
                                if (option === currentQuestion.correctAnswer) { optionStyle.border = `2px solid ${colors.success}`; optionStyle.background = `${colors.success}10`; }
                                else if (option === selectedOption && !isCorrect) { optionStyle.border = `2px solid ${colors.error}`; optionStyle.background = `${colors.error}10`; }
                            } else if (option === selectedOption) { optionStyle.border = `2px solid ${colors.primary}`; optionStyle.background = `${colors.primary}10`; }
                            return (
                                <motion.button key={i} whileHover={!showFeedback ? { scale: 1.01, borderColor: colors.primary } : {}} whileTap={!showFeedback ? { scale: 0.99 } : {}} onClick={() => !showFeedback && setSelectedOption(option)} style={optionStyle}>
                                    <span style={{ width: '32px', height: '32px', borderRadius: '8px', background: option === selectedOption ? colors.primary : colors.border, color: option === selectedOption ? '#FFFFFF' : colors.textSecondary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, flexShrink: 0 }}>{['A', 'B', 'C', 'D'][i]}</span>
                                    {option}
                                    {showFeedback && option === currentQuestion.correctAnswer && <span style={{ marginLeft: 'auto', color: colors.success, fontSize: '20px' }}>✓</span>}
                                    {showFeedback && option === selectedOption && !isCorrect && <span style={{ marginLeft: 'auto', color: colors.error, fontSize: '20px' }}>✗</span>}
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Submit Button */}
                    {showFeedback ? (
                        <motion.button
                            style={{
                                width: '100%',
                                padding: 'clamp(10px, 1.8vh, 14px)',
                                marginTop: 'clamp(10px, 2vh, 18px)',
                                background: colors.border,
                                color: colors.textSecondary,
                                border: 'none',
                                borderRadius: '14px',
                                fontSize: 'clamp(14px, 1.8vh, 16px)',
                                fontWeight: 700,
                                cursor: 'default',
                                fontFamily: "'Inter', sans-serif",
                            }}
                        >
                            {isCorrect ? 'Correct! ✅' : 'Wrong ❌'}
                        </motion.button>
                    ) : (
                        <motion.button
                            whileHover={selectedOption ? { scale: 1.02 } : {}}
                            whileTap={selectedOption ? { scale: 0.98 } : {}}
                            onClick={handleAnswer}
                            disabled={!selectedOption}
                            style={{
                                width: '100%',
                                padding: 'clamp(10px, 1.8vh, 14px)',
                                marginTop: 'clamp(10px, 2vh, 18px)',
                                background: selectedOption ? 'linear-gradient(135deg, #2563EB, #0D9488)' : colors.border,
                                color: selectedOption ? '#FFFFFF' : colors.textSecondary,
                                border: 'none',
                                borderRadius: '14px',
                                fontSize: 'clamp(14px, 1.8vh, 16px)',
                                fontWeight: 700,
                                cursor: selectedOption ? 'pointer' : 'default',
                                fontFamily: "'Inter', sans-serif",
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                transition: 'all 0.3s ease',
                                opacity: selectedOption ? 1 : 0.5,
                            }}
                        >
                            Submit Answer <FiChevronRight size={18} />
                        </motion.button>
                    )}
                </motion.div>

                {/* Question Counter Dots */}
                <div className="quiz-live-dots" style={{
                    marginTop: 'clamp(8px, 1.5vh, 14px)',
                    display: 'grid',
                    gridTemplateColumns: `repeat(${totalQuestions}, minmax(0, 1fr))`,
                    gap: '3px',
                    flexShrink: 0,
                }}>
                    {Array.from({ length: totalQuestions }).map((_, index) => (
                        <div
                            key={index}
                            style={{
                                height: '5px',
                                borderRadius: '2px',
                                background: index < questionsAnswered 
                                    ? (responses[index]?.isCorrect ? colors.success : colors.error)
                                    : index === questionsAnswered ? colors.primary : colors.border,
                                transition: 'all 0.3s ease',
                            }}
                        />
                    ))}
                </div>
            </div>
            </main>
        </div>
    );
};

export default Quiz;