import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiTarget, FiStar, FiBarChart2,
    FiCalendar, FiTrendingUp, FiArrowLeft, FiActivity,
    FiChevronRight, FiClock, FiCheckCircle, FiXCircle,
    FiZap, FiHelpCircle, FiChevronDown, FiAward
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { progressAPI } from '../services/api';
import { toast } from 'react-toastify';

const Progress = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const isDark = theme === 'dark';
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedAttempt, setSelectedAttempt] = useState(null);
    const [topicFilter, setTopicFilter] = useState('overall');
    const [openFaq, setOpenFaq] = useState(null);
    const [latestAttemptDetail, setLatestAttemptDetail] = useState(null);
    const [loadingRecent, setLoadingRecent] = useState(false);

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        surfaceAlt: isDark ? '#0F172A' : '#F1F5F9',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
        primary: '#2563EB',
        teal: '#0D9488',
        gold: '#D97706',
        purple: '#7C3AED',
        emerald: '#059669',
        rose: '#EC4899',
    };

    const badgeConfig = {
        'Beginner': { bg: '#ECFDF5', color: '#059669', icon: '🌱', gradient: 'linear-gradient(135deg, #059669, #047857)' },
        'Intermediate': { bg: '#FFFBEB', color: '#D97706', icon: '⭐', gradient: 'linear-gradient(135deg, #D97706, #B45309)' },
        'Advanced': { bg: '#EFF6FF', color: '#2563EB', icon: '👑', gradient: 'linear-gradient(135deg, #2563EB, #1D4ED8)' },
    };

    const fetchLatestAttemptDetail = useCallback(async (attemptId) => {
        setLoadingRecent(true);
        try {
            const response = await progressAPI.getAttemptDetail(attemptId);
            console.log('📊 Latest Attempt Detail:', response.data);
            if (response.data.success) {
                setLatestAttemptDetail(response.data.data);
            }
        } catch (error) {
            console.log('Error loading latest attempt detail:', error);
        } finally {
            setLoadingRecent(false);
        }
    }, []);

    const fetchProgress = useCallback(async () => {
        setLoading(true);
        try {
            const response = await progressAPI.getProgress();
            console.log('📊 Progress API Response:', response.data);
            if (response.data.success) {
                const data = response.data.data;
                setStats(data);

                // Fetch latest attempt detail for Recent view
                if (data.attempts && data.attempts.length > 0) {
                    // Attempts are already sorted newest-first from backend
                    const latestAttemptId = data.attempts[0]?.attemptId || data.attempts[0]?._id;
                    if (latestAttemptId) {
                        await fetchLatestAttemptDetail(latestAttemptId);
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching progress:', error);
            toast.error('Error loading progress');
        } finally {
            setLoading(false);
        }
    }, [fetchLatestAttemptDetail]);

    useEffect(() => {
        fetchProgress();
    }, [fetchProgress]);

    const fetchAttemptDetail = async (attemptId) => {
        try {
            const response = await progressAPI.getAttemptDetail(attemptId);
            if (response.data.success) {
                setSelectedAttempt(response.data.data);
            }
        } catch (error) {
            console.log('Loading attempt detail...');
        }
    };

    // ============================================================
    // GET RECENT SCORE
    // ============================================================
    const getRecentScore = () => {
        if (!stats || !stats.attempts || stats.attempts.length === 0) return 'N/A';
        return stats.attempts[0]?.score || 'N/A';
    };

    // ============================================================
    // OVERALL TOPIC PERFORMANCE - Across ALL attempts
    // Uses backend's aggregated topicPerformance
    // ============================================================
    const getOverallTopicStats = () => {
        if (!stats) return [];

        if (stats.topicPerformance && stats.topicPerformance.length > 0) {
            return stats.topicPerformance.map(topic => ({
                concept: topic.concept || 'General',
                accuracy: topic.accuracy || 0,
                correct: topic.correctAnswers || topic.correct || 0,
                total: topic.totalQuestions || topic.total || 0
            }));
        }

        return [];
    };

    // ============================================================
    // RECENT TOPIC PERFORMANCE - Only from LATEST attempt
    // Uses the latest attempt's detailed responses
    // ============================================================
    const getRecentTopicStats = () => {
        // Use the latest attempt detail fetched from backend
        if (!latestAttemptDetail) return [];

        const responses = latestAttemptDetail.responses;
        if (!responses || responses.length === 0) return [];

        const conceptMap = {};
        responses.forEach(response => {
            const concept = response.concept || 'General';
            if (!conceptMap[concept]) {
                conceptMap[concept] = { correct: 0, total: 0 };
            }
            conceptMap[concept].total++;
            if (response.isCorrect) {
                conceptMap[concept].correct++;
            }
        });

        return Object.keys(conceptMap).map(concept => ({
            concept: concept,
            accuracy: Math.round((conceptMap[concept].correct / conceptMap[concept].total) * 100),
            correct: conceptMap[concept].correct,
            total: conceptMap[concept].total
        }));
    };

    const getColorForScore = (score) => {
        if (score >= 80) return '#059669';
        if (score >= 60) return '#0D9488';
        if (score >= 40) return '#D97706';
        return '#EF4444';
    };

    const getLabelForScore = (score) => {
        if (score >= 80) return 'Mastered 🏆';
        if (score >= 60) return 'Proficient ⭐';
        if (score >= 40) return 'Learning 📚';
        return 'Needs Work 💪';
    };

    const overallTopics = getOverallTopicStats();
    const recentTopics = getRecentTopicStats();
    const recentScore = getRecentScore();

    // Display data based on selected filter
    const displayedTopics = topicFilter === 'overall' ? overallTopics : recentTopics;

    const progressFaqs = [
        { q: 'How is my progress calculated?', a: 'Your progress is calculated based on quiz attempts, correct answers per topic, and overall performance. Each topic accuracy is computed as (correct answers / total questions) × 100.' },
        { q: 'What is the difference between Recent and Overall?', a: 'Recent shows topic performance from only your latest quiz attempt. Overall aggregates performance across all your quiz attempts, giving a complete picture of your learning journey.' },
        { q: 'How can I improve my weak topics?', a: 'Focus on topics with lower accuracy by taking more quizzes, reviewing AI explanations, and using the recommended resources on the Recommendations page.' },
        { q: 'When do I earn a new badge?', a: 'Badges are earned based on your cumulative performance. Score 80% or higher for Advanced, 50-79% for Intermediate, and below 50% for Beginner.' },
    ];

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
                </div>
            </div>
        );
    }

    const currentBadge = stats?.currentBadge || 'Not earned';
    const badge = badgeConfig[currentBadge] || { bg: '#F1F5F9', color: '#64748B', icon: '🎓', gradient: 'linear-gradient(135deg, #64748B, #475569)' };

    return (
        <div style={{ minHeight: '100vh', background: colors.bg, transition: 'background 0.4s ease' }}>
            <Navbar />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '28px 24px 48px' }}>

                {/* ========== HEADER ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, type: 'spring' }}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '16px',
                        marginBottom: '32px',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/dashboard')}
                            style={{
                                background: colors.surface,
                                border: `1px solid ${colors.border}`,
                                borderRadius: '12px',
                                padding: '10px 14px',
                                cursor: 'pointer',
                                color: colors.textSecondary,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                transition: 'all 0.3s ease',
                                fontFamily: "'Inter', sans-serif",
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = colors.primary;
                                e.currentTarget.style.color = colors.primary;
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = colors.border;
                                e.currentTarget.style.color = colors.textSecondary;
                            }}
                        >
                            <FiArrowLeft size={18} /> Back
                        </motion.button>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '14px',
                            background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(37,99,235,0.3)',
                        }}>
                            <FiTrendingUp size={22} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '26px', fontWeight: 800, color: colors.text, letterSpacing: '-0.5px' }}>
                                Your Progress
                            </h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                                Track your C++ learning journey
                            </p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <motion.button
                            whileHover={{ y: -2, boxShadow: '0 8px 22px rgba(217,119,6,0.2)' }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => navigate('/achievements')}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '9px',
                                padding: '12px 16px',
                                borderRadius: '14px',
                                background: isDark ? 'rgba(217,119,6,0.12)' : '#FFFBEB',
                                border: `1px solid ${isDark ? 'rgba(217,119,6,0.35)' : '#FDE68A'}`,
                                color: isDark ? '#FBBF24' : '#B45309',
                                fontSize: '13px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                            }}
                        >
                            <FiAward size={17} />
                            Achievements
                            <span style={{
                                minWidth: '22px',
                                padding: '2px 6px',
                                borderRadius: '999px',
                                background: isDark ? 'rgba(217,119,6,0.2)' : '#FEF3C7',
                                textAlign: 'center',
                                fontSize: '11px',
                            }}>
                                {stats ? stats.unlockedAchievements || 0 : '—'}
                            </span>
                        </motion.button>
                        <motion.div
                            whileHover={{ y: -2 }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '14px',
                                padding: '10px 20px',
                                borderRadius: '16px',
                                background: isDark ? 'rgba(255,255,255,0.03)' : '#FFFFFF',
                                border: `1px solid ${colors.border}`,
                                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            }}
                        >
                            <span style={{ fontSize: '28px' }}>{badge.icon}</span>
                            <div>
                                <p style={{ fontSize: '11px', color: colors.textMuted, fontWeight: 500 }}>Current Badge</p>
                                <p style={{
                                    fontSize: '15px',
                                    fontWeight: 700,
                                    background: badge.gradient,
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}>
                                    {currentBadge}
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ========== STATS OVERVIEW - WITH RECENT SCORE ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                        gap: '16px',
                        marginBottom: '32px',
                    }}
                >
                    {[
                        { 
                            icon: <FiTarget size={18} />, 
                            label: 'Total Quizzes', 
                            value: stats?.totalQuizzes || 0, 
                            color: colors.primary 
                        },
                        { 
                            icon: <FiStar size={18} />, 
                            label: 'Average Score', 
                            value: `${stats?.averageScore || 0}%`, 
                            color: colors.gold 
                        },
                        { 
                            icon: <FiZap size={18} />, 
                            label: 'Recent Score', 
                            value: `${recentScore}${recentScore !== 'N/A' ? '%' : ''}`, 
                            color: colors.rose 
                        },
                        { 
                            icon: <FiTrendingUp size={18} />, 
                            label: 'Highest Score', 
                            value: `${stats?.highestScore || 0}%`, 
                            color: colors.emerald 
                        },
                        { 
                            icon: <FiActivity size={18} />, 
                            label: 'Total Attempts', 
                            value: stats?.attempts?.length || 0, 
                            color: colors.purple 
                        },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -4, boxShadow: `0 8px 25px ${stat.color}20` }}
                            style={{
                                background: colors.surface,
                                borderRadius: '14px',
                                padding: '18px 16px',
                                border: `1px solid ${colors.border}`,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '14px',
                                transition: 'all 0.3s ease',
                                position: 'relative',
                                overflow: 'hidden',
                            }}
                        >
                            <div style={{
                                position: 'absolute',
                                top: '-30px',
                                right: '-30px',
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: `${stat.color}06`,
                                pointerEvents: 'none',
                            }} />
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '10px',
                                background: `${stat.color}15`,
                                color: stat.color,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                position: 'relative',
                                zIndex: 1,
                            }}>
                                {stat.icon}
                            </div>
                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <p style={{ fontSize: '20px', fontWeight: 800, color: colors.text, lineHeight: 1 }}>{stat.value}</p>
                                <p style={{ fontSize: '11px', color: colors.textSecondary, marginTop: '2px' }}>{stat.label}</p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* ========== TOPIC PERFORMANCE WITH RECENT/OVERALL ========== */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '20px',
                        padding: '26px',
                        border: `1px solid ${colors.border}`,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        marginBottom: '28px',
                    }}
                >
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '20px',
                        flexWrap: 'wrap',
                        gap: '12px',
                    }}>
                        <h3 style={{
                            fontSize: '17px',
                            fontWeight: 700,
                            color: colors.text,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}>
                            <FiBarChart2 size={18} color={colors.teal} /> Topic Performance
                            <span style={{
                                fontSize: '11px',
                                fontWeight: 400,
                                color: colors.textMuted,
                                marginLeft: '8px',
                            }}>
                                ({displayedTopics.length} topics)
                            </span>
                        </h3>

                        <div style={{
                            display: 'flex',
                            background: colors.border,
                            borderRadius: '10px',
                            padding: '3px',
                        }}>
                            <button
                                onClick={() => setTopicFilter('overall')}
                                style={{
                                    padding: '6px 16px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    fontFamily: "'Inter', sans-serif",
                                    background: topicFilter === 'overall' ? colors.teal : 'transparent',
                                    color: topicFilter === 'overall' ? '#FFFFFF' : colors.textSecondary,
                                    transition: 'all 0.3s ease',
                                }}
                            >
                                Overall ({overallTopics.length})
                            </button>
                            <button
                                onClick={() => setTopicFilter('recent')}
                                style={{
                                    padding: '6px 16px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    fontFamily: "'Inter', sans-serif",
                                    background: topicFilter === 'recent' ? colors.teal : 'transparent',
                                    color: topicFilter === 'recent' ? '#FFFFFF' : colors.textSecondary,
                                    transition: 'all 0.3s ease',
                                }}
                            >
                                Recent ({recentTopics.length})
                            </button>
                        </div>
                    </div>

                    {/* Loading state for recent */}
                    {topicFilter === 'recent' && loadingRecent && (
                        <div style={{ textAlign: 'center', padding: '40px 0' }}>
                            <div style={{
                                width: '40px', height: '40px',
                                border: '3px solid rgba(37,99,235,0.1)',
                                borderTop: '3px solid #2563EB',
                                borderRadius: '50%',
                                animation: 'spin 0.8s linear infinite',
                                margin: '0 auto 12px',
                            }} />
                            <p style={{ color: colors.textMuted, fontSize: '14px' }}>
                                Loading recent performance...
                            </p>
                        </div>
                    )}

                    {/* Empty state - no quiz at all */}
                    {!loadingRecent && overallTopics.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '40px 0' }}>
                            <FiBarChart2 size={40} color={colors.textMuted} style={{ marginBottom: '12px', opacity: 0.3 }} />
                            <p style={{ color: colors.textMuted, fontSize: '14px' }}>
                                Complete quizzes to see your topic performance!
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/quiz')}
                                style={{
                                    marginTop: '14px',
                                    padding: '10px 24px',
                                    background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '10px',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    boxShadow: '0 4px 15px rgba(37,99,235,0.25)',
                                }}
                            >
                                Take a Quiz
                            </motion.button>
                        </div>
                    )}

                    {/* Empty state - no recent quiz data */}
                    {!loadingRecent && topicFilter === 'recent' && recentTopics.length === 0 && overallTopics.length > 0 && (
                        <div style={{ textAlign: 'center', padding: '40px 0' }}>
                            <FiBarChart2 size={40} color={colors.textMuted} style={{ marginBottom: '12px', opacity: 0.3 }} />
                            <p style={{ color: colors.textMuted, fontSize: '14px' }}>
                                No recent quiz data available.
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/quiz')}
                                style={{
                                    marginTop: '14px',
                                    padding: '10px 24px',
                                    background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '10px',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    boxShadow: '0 4px 15px rgba(37,99,235,0.25)',
                                }}
                            >
                                Take a Quiz
                            </motion.button>
                        </div>
                    )}

                    {/* Topic list */}
                    {!loadingRecent && displayedTopics.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {displayedTopics.map((topic, i) => {
                                const color = getColorForScore(topic.accuracy);
                                const label = getLabelForScore(topic.accuracy);
                                return (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.06 }}
                                        whileHover={{
                                            y: -2,
                                            boxShadow: `0 4px 20px ${color}15`,
                                            borderColor: color,
                                        }}
                                        style={{
                                            cursor: 'default',
                                            padding: '12px 14px',
                                            borderRadius: '12px',
                                            background: isDark ? 'rgba(255,255,255,0.02)' : '#F8FAFC',
                                            border: `1px solid ${colors.border}`,
                                            transition: 'all 0.3s ease',
                                        }}
                                    >
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            marginBottom: '6px',
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <span style={{
                                                    fontSize: '14px',
                                                    fontWeight: 600,
                                                    color: colors.text,
                                                    textTransform: 'capitalize',
                                                }}>
                                                    {topic.concept || 'General'}
                                                </span>
                                                <span style={{
                                                    fontSize: '10px',
                                                    color: colors.textMuted,
                                                    background: colors.bg,
                                                    padding: '2px 10px',
                                                    borderRadius: '10px',
                                                }}>
                                                    {topic.correct || 0}/{topic.total || 0}
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{
                                                    fontSize: '10px',
                                                    fontWeight: 500,
                                                    color: color,
                                                    background: `${color}12`,
                                                    padding: '2px 10px',
                                                    borderRadius: '10px',
                                                }}>
                                                    {label}
                                                </span>
                                                <span style={{
                                                    fontSize: '15px',
                                                    fontWeight: 700,
                                                    color: color,
                                                }}>
                                                    {topic.accuracy}%
                                                </span>
                                            </div>
                                        </div>
                                        <div style={{
                                            width: '100%',
                                            height: '4px',
                                            background: colors.border,
                                            borderRadius: '3px',
                                            overflow: 'hidden',
                                        }}>
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${topic.accuracy}%` }}
                                                transition={{ duration: 0.8, delay: i * 0.05 }}
                                                style={{
                                                    height: '100%',
                                                    borderRadius: '3px',
                                                    background: `linear-gradient(90deg, ${color}, ${color}99)`,
                                                }}
                                            />
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </motion.div>

                {/* ========== QUIZ HISTORY ========== */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.45 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '20px',
                        padding: '26px',
                        border: `1px solid ${colors.border}`,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        marginBottom: '28px',
                    }}
                >
                    <h3 style={{
                        fontSize: '17px',
                        fontWeight: 700,
                        color: colors.text,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '20px',
                    }}>
                        <FiCalendar size={18} color={colors.gold} /> Quiz History
                        <span style={{
                            fontSize: '12px',
                            fontWeight: 400,
                            color: colors.textMuted,
                            marginLeft: 'auto',
                        }}>
                            {stats?.attempts?.length || 0} attempts
                        </span>
                    </h3>

                    {stats?.attempts && stats.attempts.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {stats.attempts.slice(0, 5).map((attempt, i) => {
                                const attemptBadge = badgeConfig[attempt.badgeEarned] || badgeConfig['Beginner'];
                                return (
                                    <motion.div
                                        key={i}
                                        whileHover={{ x: 4, borderColor: attemptBadge.color }}
                                        onClick={() => fetchAttemptDetail(attempt.attemptId)}
                                        style={{
                                            display: 'flex', alignItems: 'center', gap: '14px',
                                            padding: '14px 16px', borderRadius: '12px',
                                            background: colors.bg, border: `1px solid ${colors.border}`,
                                            cursor: 'pointer', transition: 'all 0.2s ease',
                                        }}
                                    >
                                        <div style={{
                                            width: '42px', height: '42px', borderRadius: '10px',
                                            background: attemptBadge.bg, display: 'flex',
                                            alignItems: 'center', justifyContent: 'center',
                                            fontSize: '20px', flexShrink: 0,
                                        }}>
                                            {attemptBadge.icon}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                                <p style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>
                                                    Score: {attempt.score}%
                                                </p>
                                                <span style={{
                                                    fontSize: '11px', fontWeight: 500,
                                                    color: attemptBadge.color,
                                                    background: `${attemptBadge.bg}`,
                                                    padding: '2px 10px', borderRadius: '12px',
                                                }}>
                                                    {attempt.badgeEarned}
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '2px' }}>
                                                <p style={{ fontSize: '11px', color: colors.textMuted }}>
                                                    {attempt.correctAnswers}/{attempt.totalQuestions} correct
                                                </p>
                                                <p style={{ fontSize: '11px', color: colors.textMuted }}>
                                                    <FiClock size={11} style={{ display: 'inline', marginRight: '4px' }} />
                                                    {new Date(attempt.completedAt).toLocaleDateString('en-US', {
                                                        month: 'short', day: 'numeric', year: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                        <FiChevronRight size={16} color={colors.textMuted} />
                                    </motion.div>
                                );
                            })}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '40px 0' }}>
                            <FiCalendar size={40} color={colors.textMuted} style={{ marginBottom: '12px', opacity: 0.3 }} />
                            <p style={{ color: colors.textMuted, fontSize: '14px' }}>
                                No quiz attempts yet. Start your first quiz!
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/quiz')}
                                style={{
                                    marginTop: '14px',
                                    padding: '10px 24px',
                                    background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '10px',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    boxShadow: '0 4px 15px rgba(37,99,235,0.25)',
                                }}
                            >
                                Take Your First Quiz
                            </motion.button>
                        </div>
                    )}
                </motion.div>

                {/* ========== FAQ ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '20px',
                        padding: '28px 24px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '28px',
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
                        <FiHelpCircle size={20} color="#3B82F6" />
                        Progress FAQ
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {progressFaqs.map((faq, i) => (
                            <div key={i} style={{
                                border: `1px solid ${colors.border}`,
                                borderRadius: '12px',
                                overflow: 'hidden',
                            }}>
                                <button
                                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                    style={{
                                        width: '100%',
                                        padding: '14px 18px',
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
                                    }}
                                >
                                    {faq.q}
                                    <FiChevronDown
                                        size={16}
                                        style={{
                                            transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.3s ease',
                                            color: colors.textSecondary,
                                        }}
                                    />
                                </button>
                                {openFaq === i && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        style={{
                                            padding: '0 18px 16px',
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

                {/* ========== ATTEMPT DETAIL MODAL ========== */}
                {selectedAttempt && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0,0,0,0.6)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 1000,
                            padding: '20px',
                            backdropFilter: 'blur(4px)',
                        }}
                        onClick={() => setSelectedAttempt(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                background: colors.surface,
                                borderRadius: '24px',
                                padding: '32px',
                                maxWidth: '600px',
                                width: '100%',
                                maxHeight: '80vh',
                                overflowY: 'auto',
                                border: `1px solid ${colors.border}`,
                                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                            }}
                        >
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '20px',
                            }}>
                                <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.text }}>
                                    Attempt Details
                                </h3>
                                <button
                                    onClick={() => setSelectedAttempt(null)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: colors.textSecondary,
                                        fontSize: '20px',
                                        padding: '4px 8px',
                                        borderRadius: '8px',
                                    }}
                                >
                                    ✕
                                </button>
                            </div>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '12px',
                                marginBottom: '20px',
                            }}>
                                <div style={{ padding: '12px', borderRadius: '12px', background: colors.bg, border: `1px solid ${colors.border}` }}>
                                    <p style={{ fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase' }}>Score</p>
                                    <p style={{ fontSize: '20px', fontWeight: 700, color: colors.text }}>{selectedAttempt.score}%</p>
                                </div>
                                <div style={{ padding: '12px', borderRadius: '12px', background: colors.bg, border: `1px solid ${colors.border}` }}>
                                    <p style={{ fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase' }}>Badge</p>
                                    <p style={{ fontSize: '20px', fontWeight: 700, color: colors.text }}>{selectedAttempt.badgeEarned}</p>
                                </div>
                                <div style={{ padding: '12px', borderRadius: '12px', background: colors.bg, border: `1px solid ${colors.border}` }}>
                                    <p style={{ fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase' }}>Correct</p>
                                    <p style={{ fontSize: '20px', fontWeight: 700, color: colors.emerald }}>{selectedAttempt.correctAnswers}</p>
                                </div>
                                <div style={{ padding: '12px', borderRadius: '12px', background: colors.bg, border: `1px solid ${colors.border}` }}>
                                    <p style={{ fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase' }}>Total</p>
                                    <p style={{ fontSize: '20px', fontWeight: 700, color: colors.text }}>{selectedAttempt.totalQuestions}</p>
                                </div>
                            </div>

                            {selectedAttempt.responses && selectedAttempt.responses.length > 0 && (
                                <div>
                                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: colors.text, marginBottom: '12px' }}>Answer Review</h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {selectedAttempt.responses.map((r, i) => (
                                            <div
                                                key={i}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '12px',
                                                    padding: '10px 14px',
                                                    borderRadius: '10px',
                                                    background: r.isCorrect ? 'rgba(5,150,105,0.06)' : 'rgba(239,68,68,0.06)',
                                                    border: `1px solid ${r.isCorrect ? 'rgba(5,150,105,0.15)' : 'rgba(239,68,68,0.15)'}`,
                                                }}
                                            >
                                                {r.isCorrect ? <FiCheckCircle size={18} color="#059669" /> : <FiXCircle size={18} color="#EF4444" />}
                                                <div style={{ flex: 1 }}>
                                                    <p style={{ fontSize: '13px', fontWeight: 500, color: colors.text }}>{r.questionText}</p>
                                                    <p style={{ fontSize: '11px', color: colors.textMuted }}>
                                                        Your answer: {r.selectedOption || 'Not answered'}
                                                        {!r.isCorrect && ` • Correct: ${r.correctAnswer}`}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setSelectedAttempt(null)}
                                style={{
                                    marginTop: '20px',
                                    width: '100%',
                                    padding: '12px',
                                    background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    boxShadow: '0 4px 15px rgba(37,99,235,0.25)',
                                }}
                            >
                                Close
                            </motion.button>
                        </motion.div>
                    </motion.div>
                )}

                <style>{`
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                `}</style>

            </div>
        </div>
    );
};

export default Progress;