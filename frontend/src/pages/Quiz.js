import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiPlay, FiZap, FiTarget, FiClock,
    FiCpu, FiBarChart2, FiChevronRight
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { quizAPI } from '../services/api';
import { toast } from 'react-toastify';

const Quiz = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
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
    const totalQuestions = 30;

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
    };

    const startQuiz = async () => {
        setLoading(true);
        try {
            const response = await quizAPI.start('C%2B%2B');
            const data = response.data.data;
            setQuizId(data.quizId);
            setCurrentQuestion(data.questions[0]);
            setQuizStarted(true);
        } catch (error) {
            toast.error('Failed to start quiz. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const finishQuiz = async (allResponses) => {
        setLoading(true);
        try {
            const response = await quizAPI.finish({ 
                quizId: quizId, 
                responses: allResponses 
            });
            if (response.data.success) {
                setFinalResult(response.data.data);
                setQuizFinished(true);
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
        
        // UPDATE currentQuestion with correctAnswer FIRST
        setCurrentQuestion(prev => ({
            ...prev,
            correctAnswer: correctAnswer,
        }));

        // THEN set isCorrect
        setIsCorrect(isAnswerCorrect);
        
        // THEN show feedback (now currentQuestion has correctAnswer)
        setShowFeedback(true);

        const newScore = isAnswerCorrect 
            ? score + (100 / totalQuestions) 
            : score;
        setScore(Math.round(newScore));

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

            if (newAnswered >= totalQuestions) {
                finishQuiz(updatedResponses);
            } else if (evalData.nextQuestion) {
                setCurrentQuestion(evalData.nextQuestion);
            } else {
                finishQuiz(updatedResponses);
            }
        }, 1500);

    } catch (error) {
        toast.error('Error evaluating answer');
        setShowFeedback(false);
        setSelectedOption(null);
        setIsCorrect(null);
    }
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
                                width: '100px',
                                height: '100px',
                                borderRadius: '26px',
                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 28px',
                                boxShadow: '0 20px 50px rgba(37,99,235,0.35)',
                            }}
                        >
                            <FiZap size={44} color="#fff" />
                        </motion.div>

                        <h1 style={{
                            fontSize: '38px',
                            fontWeight: 900,
                            color: colors.text,
                            marginBottom: '10px',
                            letterSpacing: '-0.5px',
                        }}>
                            C++ Adaptive Quiz
                        </h1>
                        <p style={{
                            fontSize: '17px',
                            color: colors.textSecondary,
                            marginBottom: '6px',
                            lineHeight: 1.6,
                        }}>
                            Test your C++ programming knowledge with {totalQuestions} questions
                        </p>
                        <p style={{
                            fontSize: '14px',
                            color: colors.textSecondary,
                            marginBottom: '40px',
                            opacity: 0.8,
                        }}>
                            Difficulty adapts in real‑time based on your performance
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                            gap: '16px',
                            marginBottom: '40px',
                        }}
                    >
                        {[
                            { icon: <FiTarget size={22} />, label: 'Adaptive', desc: 'Difficulty adjusts', color: '#2563EB' },
                            { icon: <FiCpu size={22} />, label: 'AI Powered', desc: 'Smart evaluation', color: '#0D9488' },
                            { icon: <FiClock size={22} />, label: '30 Questions', desc: '~20 minutes', color: '#D97706' },
                        ].map((feat, i) => (
                            <div key={i} style={{
                                background: colors.surface,
                                borderRadius: '18px',
                                padding: '20px 16px',
                                border: `1px solid ${colors.border}`,
                                textAlign: 'center',
                            }}>
                                <div style={{
                                    width: '44px', height: '44px', borderRadius: '12px',
                                    background: `${feat.color}15`, color: feat.color,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    margin: '0 auto 10px',
                                }}>
                                    {feat.icon}
                                </div>
                                <p style={{ fontSize: '14px', fontWeight: 700, color: colors.text }}>{feat.label}</p>
                                <p style={{ fontSize: '12px', color: colors.textSecondary }}>{feat.desc}</p>
                            </div>
                        ))}
                    </motion.div>

                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        whileHover={{ scale: 1.04, boxShadow: '0 15px 40px rgba(37,99,235,0.4)' }}
                        whileTap={{ scale: 0.96 }}
                        onClick={startQuiz}
                        disabled={loading}
                        style={{
                            padding: '18px 42px',
                            background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '16px',
                            fontSize: '18px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontFamily: "'Inter', sans-serif",
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '12px',
                            boxShadow: '0 12px 35px rgba(37,99,235,0.3)',
                        }}
                    >
                        {loading ? (
                            <>
                                <div style={{
                                    width: '22px', height: '22px',
                                    border: '3px solid rgba(255,255,255,0.3)',
                                    borderTop: '3px solid #fff',
                                    borderRadius: '50%',
                                    animation: 'spin 0.8s linear infinite',
                                }} />
                                Loading...
                            </>
                        ) : (
                            <>
                                <FiPlay size={22} /> Start Quiz
                            </>
                        )}
                    </motion.button>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        style={{
                            marginTop: '24px',
                            fontSize: '13px',
                            color: colors.textSecondary,
                            opacity: 0.6,
                        }}
                    >
                        You can exit anytime — progress is not saved until completion
                    </motion.p>
                </div>
            </div>
        );
    }

    // Result screen
    if (quizFinished && finalResult) {
        const badge = badgeConfig[finalResult.badgeEarned];
        return (
            <div style={{ minHeight: '100vh', background: colors.bg }}>
                <Navbar />
                <div style={{ maxWidth: '600px', margin: '0 auto', padding: '60px 24px', textAlign: 'center' }}>
                    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, type: 'spring' }}>
                        <div style={{ fontSize: '64px', marginBottom: '16px' }}>{badge?.icon || '🌱'}</div>
                        <h1 style={{ fontSize: '32px', fontWeight: 800, color: colors.text, marginBottom: '8px' }}>
                            Quiz Complete!
                        </h1>
                        <div style={{
                            fontSize: '52px', fontWeight: 900,
                            background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                            marginBottom: '4px',
                        }}>
                            {finalResult.score}%
                        </div>
                        <p style={{ fontSize: '18px', fontWeight: 700, color: badge?.color || colors.text, marginBottom: '8px' }}>
                            {finalResult.badgeEarned} Level
                        </p>
                        <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '32px' }}>
                            {finalResult.correctAnswers} out of {finalResult.totalQuestions} correct
                        </p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                onClick={() => {
                                    setQuizStarted(false); setQuizFinished(false); setFinalResult(null);
                                    setScore(0); setQuestionsAnswered(0); setAnsweredIds([]); setResponses([]);
                                }}
                                style={{ padding: '14px 28px', background: 'linear-gradient(135deg, #2563EB, #0D9488)', color: '#FFFFFF', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif", display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiPlay size={18} /> Retry Quiz
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                onClick={() => navigate('/dashboard')}
                                style={{ padding: '14px 28px', background: colors.surface, color: colors.text, border: `1px solid ${colors.border}`, borderRadius: '14px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif", display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiBarChart2 size={18} /> Dashboard
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </div>
        );
    }

    // Quiz in progress
    const progressPercent = (questionsAnswered / totalQuestions) * 100;

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <Navbar />
            <div style={{ maxWidth: '750px', margin: '0 auto', padding: '32px 24px' }}>
                
                {/* Progress Bar */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ marginBottom: '32px' }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: colors.textSecondary }}>
                            Question {questionsAnswered + 1} of {totalQuestions}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: colors.primary }}>
                            Score: {Math.round(score)}%
                        </span>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: colors.border, borderRadius: '4px', overflow: 'hidden' }}>
                        <motion.div
                            style={{ height: '100%', borderRadius: '4px', background: 'linear-gradient(90deg, #2563EB, #0D9488)' }}
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                </motion.div>

                {/* Question Card */}
                <motion.div
                    key={currentQuestion?.questionId}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '24px',
                        padding: '36px 32px',
                        border: `1px solid ${colors.border}`,
                        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                    }}
                >
                    {/* Difficulty & Concept Badges */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <span style={{
                            padding: '6px 14px', borderRadius: '20px',
                            fontSize: '12px', fontWeight: 600,
                            background: `${getDifficultyColor(currentQuestion?.difficulty)}15`,
                            color: getDifficultyColor(currentQuestion?.difficulty),
                        }}>
                            {currentQuestion?.difficulty}
                        </span>
                        <span style={{
                            padding: '6px 14px', borderRadius: '20px',
                            fontSize: '12px', fontWeight: 600,
                            background: `${colors.primary}15`, color: colors.primary,
                            textTransform: 'capitalize',
                        }}>
                            {currentQuestion?.concept}
                        </span>
                    </div>

                    {/* Question Text */}
                    <h2 style={{
                        fontSize: '20px', fontWeight: 700, color: colors.text,
                        marginBottom: '28px', lineHeight: 1.5,
                    }}>
                        {currentQuestion?.text}
                    </h2>

                    {/* Options */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {currentQuestion?.options?.map((option, i) => {
                            let optionStyle = {
                                padding: '16px 20px', borderRadius: '14px',
                                border: `2px solid ${colors.border}`,
                                background: colors.surface, cursor: 'pointer',
                                fontSize: '15px', fontFamily: "'Inter', sans-serif",
                                color: colors.text, textAlign: 'left',
                                display: 'flex', alignItems: 'center', gap: '12px',
                                transition: 'all 0.2s ease',
                            };

                            if (showFeedback) {
                                if (option === currentQuestion.correctAnswer) {
                                    optionStyle.border = `2px solid ${colors.success}`;
                                    optionStyle.background = `${colors.success}10`;
                                } else if (option === selectedOption && !isCorrect) {
                                    optionStyle.border = `2px solid ${colors.error}`;
                                    optionStyle.background = `${colors.error}10`;
                                }
                            } else if (option === selectedOption) {
                                optionStyle.border = `2px solid ${colors.primary}`;
                                optionStyle.background = `${colors.primary}10`;
                            }

                            return (
                                <motion.button
                                    key={i}
                                    whileHover={!showFeedback ? { scale: 1.01, borderColor: colors.primary } : {}}
                                    whileTap={!showFeedback ? { scale: 0.99 } : {}}
                                    onClick={() => !showFeedback && setSelectedOption(option)}
                                    style={optionStyle}
                                >
                                    <span style={{
                                        width: '32px', height: '32px', borderRadius: '8px',
                                        background: option === selectedOption ? colors.primary : colors.border,
                                        color: option === selectedOption ? '#FFFFFF' : colors.textSecondary,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '14px', fontWeight: 700, flexShrink: 0,
                                    }}>
                                        {['A', 'B', 'C', 'D'][i]}
                                    </span>
                                    {option}
                                    {showFeedback && option === currentQuestion.correctAnswer && (
                                        <span style={{ marginLeft: 'auto', color: colors.success, fontSize: '20px' }}>✓</span>
                                    )}
                                    {showFeedback && option === selectedOption && !isCorrect && (
                                        <span style={{ marginLeft: 'auto', color: colors.error, fontSize: '20px' }}>✗</span>
                                    )}
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Submit Button */}
                    <motion.button
                        whileHover={selectedOption && !showFeedback ? { scale: 1.02 } : {}}
                        whileTap={selectedOption && !showFeedback ? { scale: 0.98 } : {}}
                        onClick={handleAnswer}
                        disabled={!selectedOption || showFeedback}
                        style={{
                            width: '100%', padding: '15px', marginTop: '24px',
                            background: selectedOption && !showFeedback
                                ? 'linear-gradient(135deg, #2563EB, #0D9488)'
                                : colors.border,
                            color: selectedOption && !showFeedback ? '#FFFFFF' : colors.textSecondary,
                            border: 'none', borderRadius: '14px',
                            fontSize: '16px', fontWeight: 700,
                            cursor: selectedOption ? 'pointer' : 'default',
                            fontFamily: "'Inter', sans-serif",
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                            transition: 'all 0.3s ease',
                        }}
                    >
                        {showFeedback ? (
                            isCorrect ? 'Correct! ✅' : 'Wrong ❌'
                        ) : (
                            <>Submit Answer <FiChevronRight size={18} /></>
                        )}
                    </motion.button>
                </motion.div>
            </div>
        </div>
    );
};

export default Quiz;