import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiPlay, FiTrendingUp, FiAward, FiTarget,
    FiStar, FiZap, FiCpu, FiArrowRight, FiBarChart2,
    FiActivity, FiHexagon, FiCalendar, FiBookOpen,
    FiHelpCircle, FiChevronDown, FiMail, FiMapPin,
    FiShield, FiLayers, FiMonitor, FiGlobe,
    FiSend, FiMessageSquare, FiCheckCircle, FiClock,
    FiUser, FiRefreshCw, FiPhone, FiTrendingDown
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import MainLogo from '../components/MainLogo';
import HeroEntity from '../components/HeroEntity';
import { progressAPI, feedbackAPI } from '../services/api';
import { toast } from 'react-toastify';
import { settingsAPI } from '../services/api';

const Dashboard = () => {
    const { user } = useAuth();
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [openFaq, setOpenFaq] = useState(null);
    const [feedbacks, setFeedbacks] = useState([]);
    const [feedbackForm, setFeedbackForm] = useState({ rating: 5, message: '' });
    const [submitting, setSubmitting] = useState(false);
    const [settings, setSettings] = useState({ enableFeedback: true, enableNotifications: true });

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await settingsAPI.getPublic();
                if (response.data.success) {
                    setSettings(response.data.data);
                }
            } catch (error) {
                console.log('Using default settings');
            }
        };
        fetchSettings();
    }, []);

    const isDark = theme === 'dark';

    useEffect(() => {
        fetchData();
        fetchFeedbacks();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await progressAPI.getProgress();
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) { console.log('Loading...'); }
        finally {
            setLoading(false);
        }
    };

    const fetchFeedbacks = async () => {
        try {
            const response = await feedbackAPI.getAll();
            setFeedbacks(response.data.data || []);
        } catch (error) { console.log('Loading feedbacks...'); }
    };

    const submitFeedback = async () => {
        if (!feedbackForm.message.trim()) {
            toast.error('Please write your feedback');
            return;
        }
        setSubmitting(true);
        try {
            await feedbackAPI.submit(feedbackForm);
            toast.success('Feedback submitted! Thank you! 🎉');
            setFeedbackForm({ rating: 5, message: '' });
            fetchFeedbacks();
        } catch (error) {
            toast.error('Failed to submit feedback');
        } finally {
            setSubmitting(false);
        }
    };

    // ============================================================
    // PERSONALIZED GREETING
    // ============================================================
    const getGreeting = () => {
        const hour = new Date().getHours();
        const name = user?.name?.split(' ')[0] || 'Student';
        if (hour < 12) return `Good morning, ${name}! `;
        if (hour < 17) return `Good afternoon, ${name}! `;
        if (hour < 21) return `Good evening, ${name}! `;
        return `Good night, ${name}! `;
    };

    // ============================================================
    // WEAK TOPICS - Based on actual quiz performance
    // ============================================================
    const getWeakTopics = () => {
        if (!stats || !stats.topicPerformance) return [];
        const weak = stats.topicPerformance
            .filter(t => t.accuracy < 50)
            .sort((a, b) => a.accuracy - b.accuracy)
            .slice(0, 4);
        return weak.length > 0 ? weak : [];
    };

    // ============================================================
    // RECOMMENDATION NAVIGATION - Based on quiz attempts
    // ============================================================
    const handleRecommendationClick = () => {
        const attempts = stats?.attempts || [];
        if (attempts.length === 0) {
            navigate('/quiz');
        } else {
            navigate('/recommendations');
        }
    };

    const weakTopics = getWeakTopics();
    const hasAttempts = (stats?.attempts?.length || 0) > 0;

    const badgeConfig = {
        'Beginner': { bg: '#ECFDF5', color: '#059669', border: '#A7F3D0', icon: '🌱', label: 'Beginner' },
        'Intermediate': { bg: '#FFFBEB', color: '#D97706', border: '#FDE68A', icon: '⭐', label: 'Intermediate' },
        'Advanced': { bg: '#EFF6FF', color: '#2563EB', border: '#BFDBFE', icon: '👑', label: 'Advanced' },
    };

    const currentBadge = stats?.currentBadge || 'Beginner';
    const badge = badgeConfig[currentBadge] || badgeConfig['Beginner'];

    const realStats = [
        { icon: <FiTarget size={20} />, label: 'Total Quizzes', value: stats?.totalQuizzes || 0, color: '#2563EB', bg: '#EFF6FF' },
        { icon: <FiStar size={20} />, label: 'Average Score', value: `${stats?.averageScore || 0}%`, color: '#D97706', bg: '#FFFBEB' },
        { icon: <FiAward size={20} />, label: 'Current Badge', value: currentBadge, color: badge.color, bg: badge.bg },
        { icon: <FiTrendingUp size={20} />, label: 'Highest Score', value: `${stats?.highestScore || 0}%`, color: '#059669', bg: '#ECFDF5' },
    ];

    const colors = {
        bg: isDark ? '#0A0F1E' : '#FFFFFF',
        surface: isDark ? '#141E33' : '#FFFFFF',
        surfaceAlt: isDark ? '#0D1525' : '#F8FAFC',
        border: isDark ? '#1E2D45' : '#E2E8F0',
        text: isDark ? '#E8EDF5' : '#1E293B',
        textSecondary: isDark ? '#8B9DC3' : '#64748B',
        textMuted: isDark ? '#5A6E8E' : '#94A3B8',
        heroBg: isDark
            ? 'linear-gradient(135deg, #0F1D3A 0%, #141E33 50%, #0A0F1E 100%)'
            : 'linear-gradient(135deg, #1E3A5F 0%, #2563EB 30%, #0D9488 70%, #7C3AED 100%)',
        footerBg: isDark ? '#0D1525' : '#1E293B',
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', background: colors.bg }}>
                <Navbar />
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                    <div style={{
                        width: '50px', height: '50px',
                        border: '4px solid rgba(37,99,235,0.1)',
                        borderTop: '4px solid #2563EB',
                        borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite',
                    }} />
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: colors.bg, transition: 'background 0.4s ease' }}>
            <Navbar />

            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '28px 24px 48px' }}>

                {/* ========== HERO SECTION WITH PERSONALIZED GREETING ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, type: 'spring' }}
                    style={{
                        background: colors.heroBg,
                        borderRadius: '32px',
                        padding: '26px 42px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '30px',
                        marginBottom: '22px',
                        position: 'relative',
                        overflow: 'hidden',
                        border: `1px solid ${isDark ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.1)'}`,
                        boxShadow: isDark ? '0 0 60px rgba(59,130,246,0.1)' : '0 20px 60px rgba(37,99,235,0.2)',
                    }}
                >
                    <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '250px', height: '250px', borderRadius: '50%', border: `2px solid ${isDark ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.08)'}`, pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', bottom: '-80px', left: '10%', width: '300px', height: '300px', borderRadius: '50%', border: `2px solid ${isDark ? 'rgba(20,184,166,0.12)' : 'rgba(255,255,255,0.06)'}`, pointerEvents: 'none' }} />

                    <div style={{ flex: 1, minWidth: '300px', position: 'relative', zIndex: 1 }}>
                        {/* Personalized Greeting */}
                        <div style={{
                            fontSize: '18px',
                            fontWeight: 500,
                            color: 'rgba(255,255,255,0.85)',
                            marginBottom: '8px',
                            letterSpacing: '0.3px',
                        }}>
                            {getGreeting()}
                        </div>

                        <h1 style={{ fontSize: '40px', fontWeight: 900, color: '#FFFFFF', marginBottom: '10px', lineHeight: 1.1, letterSpacing: '-1px' }}>
                            Master C++ With<br />
                            <span style={{ background: 'linear-gradient(135deg, #FDE68A, #FBBF24, #F59E0B)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                Your AI Tutor
                            </span>
                        </h1>
                        <p style={{ fontSize: '17px', color: 'rgba(255,255,255,0.8)', marginBottom: '30px', lineHeight: 1.7, maxWidth: '520px' }}>
                            Adaptive quizzes, real‑time AI explanations, and personalized learning paths — all powered by intelligent technology that adapts to you.
                        </p>
                        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                            <motion.button
                                whileHover={{ scale: 1.05, boxShadow: '0 15px 40px rgba(0,0,0,0.3)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/quiz')}
                                style={{
                                    padding: '15px 30px', background: '#FFFFFF', color: '#2563EB',
                                    border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: 700,
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px',
                                    fontFamily: "'Inter', sans-serif", boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                                }}
                            >
                                <FiZap size={20} /> Start Learning
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/progress')}
                                style={{
                                    padding: '15px 30px',
                                    background: 'rgba(255,255,255,0.1)',
                                    color: '#FFFFFF',
                                    border: '1.5px solid rgba(255,255,255,0.25)',
                                    borderRadius: '14px', fontSize: '15px', fontWeight: 600,
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px',
                                    fontFamily: "'Inter', sans-serif",
                                }}
                            >
                                <FiTrendingUp size={20} /> View Progress
                            </motion.button>
                        </div>
                    </div>

                    <HeroEntity size={480} />
                </motion.div>

                {/* ========== PROGRESS OVERVIEW ========== */}
                <div style={{ marginBottom: '32px' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '18px',
                            flexWrap: 'wrap',
                            gap: '12px',
                        }}
                    >
                        <div>
                            <h2 style={{ fontSize: '20px', fontWeight: 700, color: colors.text, marginBottom: '4px' }}>
                                Your Progress Overview
                            </h2>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                                Track your learning journey at a glance
                            </p>
                        </div>
                        {/* FIXED: View Full Progress button - no transparency on hover */}
                        <motion.button
                            whileHover={{ 
                                scale: 1.05, 
                                y: -2,
                                boxShadow: '0 8px 25px rgba(37,99,235,0.35)'
                            }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/progress')}
                            style={{
                                padding: '10px 22px',
                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '14px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 4px 15px rgba(37,99,235,0.25)',
                            }}
                        >
                            View Full Progress <FiArrowRight size={16} />
                        </motion.button>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: '16px',
                        }}
                    >
                        {realStats.map((stat, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -6, boxShadow: `0 12px 30px ${stat.color}25` }}
                                style={{
                                    background: colors.surface,
                                    borderRadius: '20px',
                                    padding: '24px 20px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '16px',
                                    border: `1px solid ${colors.border}`,
                                    cursor: 'default',
                                    transition: 'all 0.3s ease',
                                    position: 'relative',
                                    overflow: 'hidden',
                                }}
                            >
                                <div style={{
                                    position: 'absolute',
                                    top: '-40px',
                                    right: '-40px',
                                    width: '100px',
                                    height: '100px',
                                    borderRadius: '50%',
                                    background: `${stat.color}08`,
                                    pointerEvents: 'none',
                                }} />
                                <div style={{
                                    width: '52px',
                                    height: '52px',
                                    borderRadius: '14px',
                                    background: `${stat.color}12`,
                                    color: stat.color,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    border: `1px solid ${stat.color}20`,
                                    position: 'relative',
                                    zIndex: 1,
                                }}>
                                    {stat.icon}
                                </div>
                                <div style={{ position: 'relative', zIndex: 1 }}>
                                    <p style={{ fontSize: '24px', fontWeight: 800, color: colors.text, lineHeight: 1 }}>
                                        {stat.value}
                                    </p>
                                    <p style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '2px' }}>
                                        {stat.label}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>

                {/* ========== WEAK TOPICS ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '20px',
                        padding: '24px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '24px',
                    }}
                >
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: colors.text, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FiTrendingDown size={18} color={colors.rose} /> Weak Topics
                    </h3>
                    {weakTopics.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {weakTopics.map((topic, i) => (
                                <div key={i} style={{
                                    padding: '8px 16px',
                                    borderRadius: '12px',
                                    background: isDark ? 'rgba(239,68,68,0.15)' : '#FEF2F2',
                                    border: '1px solid rgba(239,68,68,0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                }}>
                                    <span style={{ fontSize: '13px', fontWeight: 500, color: colors.text, textTransform: 'capitalize' }}>
                                        {topic.concept || 'General'}
                                    </span>
                                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#EF4444' }}>
                                        {topic.accuracy || 0}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ fontSize: '14px', color: colors.textMuted }}>
                            {hasAttempts ? '🎉 No weak topics detected! Keep up the excellent work!' : 'Take your first quiz to discover your weak topics.'}
                        </p>
                    )}
                </motion.div>

                {/* ========== RECOMMENDATION CARD ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '20px',
                        padding: '24px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '24px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '16px',
                    }}
                >
                    <div>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: colors.text, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <FiZap size={18} color={colors.gold} /> Recommendation
                        </h3>
                        <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                            {hasAttempts 
                                ? 'Get personalized learning recommendations based on your performance.'
                                : 'Take your first quiz to get personalized recommendations.'}
                        </p>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.05, boxShadow: `0 8px 25px rgba(37,99,235,0.35)` }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleRecommendationClick}
                        style={{
                            padding: '12px 26px',
                            background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '12px',
                            fontSize: '14px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontFamily: "'Inter', sans-serif",
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            boxShadow: '0 4px 15px rgba(37,99,235,0.25)',
                            transition: 'all 0.3s ease',
                        }}
                    >
                        {hasAttempts ? 'View Recommendations' : 'Start First Quiz'} <FiArrowRight size={16} />
                    </motion.button>
                </motion.div>

                {/* ========== RECENT ACTIVITY ========== */}
                {hasAttempts && stats?.attempts && stats.attempts.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '20px',
                            padding: '24px',
                            border: `1px solid ${colors.border}`,
                            marginBottom: '24px',
                        }}
                    >
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: colors.text, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FiClock size={18} color={colors.gold} /> Recent Activity
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {stats.attempts.slice(0, 4).map((attempt, i) => {
                                const attemptBadge = badgeConfig[attempt.badgeEarned] || badgeConfig['Beginner'];
                                return (
                                    <motion.div
                                        key={i}
                                        whileHover={{ x: 4 }}
                                        onClick={() => navigate('/progress')}
                                        style={{
                                            display: 'flex', alignItems: 'center', gap: '14px',
                                            padding: '12px 14px', borderRadius: '12px',
                                            background: isDark ? 'rgba(255,255,255,0.02)' : '#F8FAFC',
                                            border: `1px solid ${colors.border}`,
                                            cursor: 'pointer', transition: 'all 0.3s ease',
                                        }}
                                    >
                                        <div style={{
                                            width: '40px', height: '40px', borderRadius: '12px',
                                            background: attemptBadge.bg, display: 'flex',
                                            alignItems: 'center', justifyContent: 'center',
                                            fontSize: '18px', flexShrink: 0,
                                        }}>
                                            {attemptBadge.icon}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>
                                                Score: {attempt.score}%
                                            </p>
                                            <p style={{ fontSize: '11px', color: colors.textMuted, marginTop: '2px' }}>
                                                {attempt.correctAnswers}/{attempt.totalQuestions} correct • 
                                                {new Date(attempt.completedAt).toLocaleDateString('en-US', {
                                                    month: 'short', day: 'numeric', year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <FiArrowRight size={16} color={colors.textMuted} />
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}

                {/* ========== FEEDBACK & FAQ ========== */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                    gap: '24px',
                    marginBottom: '40px',
                }}>
                    {settings.enableFeedback && (
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            style={{
                                background: colors.surface,
                                borderRadius: '24px',
                                padding: '28px 24px',
                                border: `1px solid ${colors.border}`,
                            }}
                        >
                            <h3 style={{
                                fontSize: '18px',
                                fontWeight: 700,
                                color: colors.text,
                                marginBottom: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <div style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '10px',
                                    background: 'rgba(139,92,246,0.15)',
                                    color: '#8B5CF6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    <FiMessageSquare size={18} />
                                </div>
                                Share Your Feedback
                            </h3>
                            <div>
                                <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <motion.button
                                            key={star}
                                            whileHover={{ scale: 1.3 }}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => setFeedbackForm({ ...feedbackForm, rating: star })}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '28px',
                                                color: star <= feedbackForm.rating ? '#F59E0B' : '#CBD5E1',
                                                padding: 0,
                                                transition: 'all 0.2s ease',
                                            }}
                                        >
                                            ★
                                        </motion.button>
                                    ))}
                                </div>
                                <textarea
                                    value={feedbackForm.message}
                                    onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })}
                                    placeholder="Tell us about your experience with ITS..."
                                    rows={3}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        borderRadius: '12px',
                                        border: `1px solid ${colors.border}`,
                                        background: colors.surfaceAlt,
                                        color: colors.text,
                                        fontSize: '13px',
                                        fontFamily: "'Inter', sans-serif",
                                        resize: 'vertical',
                                        outline: 'none',
                                        transition: 'all 0.3s ease',
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#8B5CF6';
                                        e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.15)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = colors.border;
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={submitFeedback}
                                    disabled={submitting}
                                    style={{
                                        marginTop: '12px',
                                        padding: '12px 24px',
                                        background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
                                        color: '#FFFFFF',
                                        border: 'none',
                                        borderRadius: '10px',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        fontFamily: "'Inter', sans-serif",
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        transition: 'all 0.3s ease',
                                        opacity: submitting ? 0.7 : 1,
                                    }}
                                >
                                    <FiSend size={16} /> {submitting ? 'Submitting...' : 'Submit Feedback'}
                                </motion.button>
                            </div>

                            <div style={{ marginTop: '16px' }}>
                                <h4 style={{ fontSize: '14px', fontWeight: 600, color: colors.text, marginBottom: '10px' }}>
                                    Recent Feedback
                                </h4>
                                {feedbacks.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '160px', overflowY: 'auto' }}>
                                        {feedbacks.slice(0, 4).map((fb, i) => (
                                            <div key={i} style={{
                                                padding: '8px 12px',
                                                borderRadius: '10px',
                                                background: colors.surfaceAlt,
                                                border: `1px solid ${colors.border}`,
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                                                    <span style={{ fontSize: '12px', fontWeight: 600, color: colors.text }}>{fb.userName}</span>
                                                    <span style={{ color: '#F59E0B', fontSize: '12px' }}>{'★'.repeat(fb.rating)}</span>
                                                </div>
                                                <p style={{ fontSize: '12px', color: colors.textSecondary, lineHeight: 1.4 }}>{fb.message}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ fontSize: '13px', color: colors.textMuted, textAlign: 'center', padding: '12px' }}>
                                        No feedback yet. Be the first!
                                    </p>
                                )}
                            </div>
                        </motion.div>
                    )}

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '24px',
                            padding: '28px 24px',
                            border: `1px solid ${colors.border}`,
                        }}
                    >
                        <h3 style={{
                            fontSize: '18px',
                            fontWeight: 700,
                            color: colors.text,
                            marginBottom: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px'
                        }}>
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '10px',
                                background: 'rgba(59,130,246,0.15)',
                                color: '#3B82F6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                <FiHelpCircle size={18} />
                            </div>
                            Frequently Asked Questions
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {[
                                { q: 'What is ITS?', a: 'ITS is an AI‑powered adaptive learning platform for C++ programming. It personalizes your education through intelligent quizzes, real‑time Synthesis Clone™ explanations, and smart recommendations tailored to your knowledge level.' },
                                { q: 'How does Synthesis Clone work?', a: 'Synthesis Clone™ uses machine learning to generate explanations based on your badge level, past mistakes, and learning style. It creates personalized definitions, worked examples, and problem‑solving strategies.' },
                                { q: 'Is my data secure?', a: 'Absolutely. All data is AES‑256 encrypted via HTTPS/TLS 1.3. Passwords are bcrypt‑hashed. We implement role‑based access control and never share your personal information with third parties.' },
                                { q: 'How does adaptive difficulty work?', a: 'Our engine analyzes your cumulative score in real‑time. Above 80% moves you to Advanced questions, 50‑79% keeps Intermediate, and below 50% shifts to Beginner. Your final score determines your proficiency badge.' },
                            ].map((faq, i) => (
                                <div key={i} style={{
                                    border: `1px solid ${colors.border}`,
                                    borderRadius: '12px',
                                    overflow: 'hidden',
                                }}>
                                    <button
                                        onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            background: openFaq === i ? colors.surfaceAlt : colors.surface,
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontFamily: "'Inter', sans-serif",
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            color: colors.text,
                                            transition: 'all 0.3s ease',
                                        }}
                                    >
                                        {faq.q}
                                        <FiChevronDown
                                            size={16}
                                            style={{
                                                transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0deg)',
                                                transition: 'transform 0.3s ease',
                                                color: colors.textSecondary,
                                                flexShrink: 0,
                                            }}
                                        />
                                    </button>
                                    {openFaq === i && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            style={{
                                                padding: '0 16px 14px',
                                                fontSize: '13px',
                                                color: colors.textSecondary,
                                                lineHeight: 1.7,
                                            }}
                                        >
                                            {faq.a}
                                        </motion.div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* ========== FOOTER ========== */}
                <div style={{
                    background: colors.footerBg,
                    borderRadius: '28px',
                    padding: '40px 32px',
                    color: '#F1F5F9',
                    position: 'relative',
                    overflow: 'hidden',
                }}>
                    <div style={{
                        position: 'absolute',
                        top: '-100px',
                        right: '-100px',
                        width: '300px',
                        height: '300px',
                        borderRadius: '50%',
                        background: 'rgba(59,130,246,0.05)',
                        pointerEvents: 'none',
                    }} />

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: '32px'
                        }}>
                            <div>
                                <MainLogo width={220} height={45} />
                                <p style={{ fontSize: '13px', color: '#94A3B8', marginTop: '14px', lineHeight: 1.7 }}>
                                    AI‑powered adaptive learning for C++ programming with intelligent quizzes,
                                    real‑time explanations, and personalized recommendations.
                                </p>
                            </div>
                            <div>
                                <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', color: '#FFFFFF' }}>
                                    Quick Links
                                </h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {[
                                        { label: 'Start Quiz', icon: <FiZap size={14} />, onClick: () => navigate('/quiz') },
                                        { label: 'Progress', icon: <FiBarChart2 size={14} />, onClick: () => navigate('/progress') },
                                        { label: 'Resources', icon: <FiBookOpen size={14} />, onClick: () => navigate('/recommendations') },
                                        { label: 'About', icon: <FiHelpCircle size={14} />, onClick: () => navigate('/about') }
                                    ].map((link, i) => (
                                        <button
                                            key={i}
                                            onClick={link.onClick}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: '#94A3B8',
                                                cursor: 'pointer',
                                                fontSize: '13px',
                                                textAlign: 'left',
                                                fontFamily: "'Inter', sans-serif",
                                                padding: '6px 0',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                transition: 'all 0.3s ease',
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.color = '#FFFFFF';
                                                e.currentTarget.style.transform = 'translateX(4px)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.color = '#94A3B8';
                                                e.currentTarget.style.transform = 'translateX(0)';
                                            }}
                                        >
                                            {link.icon} {link.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', color: '#FFFFFF' }}>
                                    Contact
                                </h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <p style={{ fontSize: '13px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiMail size={14} /> its.support@example.com
                                    </p>
                                    <p style={{ fontSize: '13px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiPhone size={14} /> 03296824960
                                    </p>
                                    <p style={{ fontSize: '13px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiGlobe size={14} /> Pakistan
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div style={{
                            borderTop: '1px solid rgba(255,255,255,0.08)',
                            marginTop: '24px',
                            paddingTop: '16px',
                            textAlign: 'center'
                        }}>
                            <p style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <FiCpu size={14} color="#3B82F6" />
                                ITS • Intelligent Tutoring System • © 2026
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;