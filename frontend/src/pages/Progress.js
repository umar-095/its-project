import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiTarget, FiStar, FiAward, FiArrowRight, FiBarChart2,
    FiCalendar, FiTrendingUp, FiArrowLeft, FiActivity,
    FiChevronRight, FiClock, FiCheckCircle, FiXCircle,
    FiZap, FiCpu, FiBookOpen, FiHexagon, FiLayers,
    FiShield, FiTrendingDown
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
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
        pink: '#EC4899',
    };

    const badgeConfig = {
        'Beginner': { bg: '#ECFDF5', color: '#059669', icon: '🌱', gradient: 'linear-gradient(135deg, #059669, #047857)' },
        'Intermediate': { bg: '#FFFBEB', color: '#D97706', icon: '⭐', gradient: 'linear-gradient(135deg, #D97706, #B45309)' },
        'Advanced': { bg: '#EFF6FF', color: '#2563EB', icon: '👑', gradient: 'linear-gradient(135deg, #2563EB, #1D4ED8)' },
    };

    useEffect(() => {
        fetchProgress();
    }, []);

    const fetchProgress = async () => {
        setLoading(true);
        try {
            const response = await progressAPI.getProgress();
            console.log('📊 Progress API Response:', JSON.stringify(response.data, null, 2));
            if (response.data.success) {
                setStats(response.data.data);
            } else {
                toast.error('Failed to load progress data');
            }
        } catch (error) {
            console.error('Error fetching progress:', error);
            toast.error('Error loading progress');
        } finally {
            setLoading(false);
        }
    };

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
    // Get Recent Score (last quiz attempt)
    // ============================================================
    const getRecentScore = () => {
        if (!stats || !stats.attempts || stats.attempts.length === 0) return 'N/A';
        return stats.attempts[0]?.score || 'N/A';
    };

    // ============================================================
    // FIXED: Get REAL topic performance data with correct/total
    // ============================================================
    const getTopicStats = () => {
        if (!stats) return [];
        
        // If topicPerformance exists from backend, use it directly
        if (stats.topicPerformance && stats.topicPerformance.length > 0) {
            return stats.topicPerformance.map(topic => ({
                concept: topic.concept || 'General',
                accuracy: topic.accuracy || 0,
                correct: topic.correctAnswers || topic.correct || 0,
                total: topic.totalQuestions || topic.total || 0
            }));
        }
        
        // If no topicPerformance, try to generate from attempts
        if (stats.attempts && stats.attempts.length > 0) {
            const conceptMap = {};
            
            stats.attempts.forEach(attempt => {
                // Check if attempt has responses with concepts
                if (attempt.responses && attempt.responses.length > 0) {
                    attempt.responses.forEach(response => {
                        const concept = response.concept || 'General';
                        if (!conceptMap[concept]) {
                            conceptMap[concept] = { correct: 0, total: 0 };
                        }
                        conceptMap[concept].total++;
                        if (response.isCorrect) {
                            conceptMap[concept].correct++;
                        }
                    });
                }
            });
            
            // Convert to array format
            return Object.keys(conceptMap).map(concept => ({
                concept: concept,
                accuracy: Math.round((conceptMap[concept].correct / conceptMap[concept].total) * 100),
                correct: conceptMap[concept].correct,
                total: conceptMap[concept].total
            }));
        }
        
        return [];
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

    const topicPerformance = getTopicStats();
    const displayedTopics = topicFilter === 'overall' ? topicPerformance : topicPerformance.slice(0, 5);
    const recentScore = getRecentScore();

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

    const currentBadge = stats?.currentBadge || 'Beginner';
    const badge = badgeConfig[currentBadge] || badgeConfig['Beginner'];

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

                    {/* Badge Display */}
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
                </motion.div>

                {/* ========== STATS OVERVIEW (5 ITEMS IN SINGLE ROW) ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(5, 1fr)',
                        gap: '16px',
                        marginBottom: '32px',
                    }}
                >
                    {[
                        { 
                            icon: <FiTarget size={20} />, 
                            label: 'Total Quizzes', 
                            value: stats?.totalQuizzes || 0, 
                            color: '#2563EB', 
                            bg: 'rgba(37,99,235,0.1)',
                            gradient: 'linear-gradient(135deg, #2563EB, #1D4ED8)'
                        },
                        { 
                            icon: <FiStar size={20} />, 
                            label: 'Average Score', 
                            value: `${stats?.averageScore || 0}%`, 
                            color: '#D97706', 
                            bg: 'rgba(217,119,6,0.1)',
                            gradient: 'linear-gradient(135deg, #D97706, #B45309)'
                        },
                        { 
                            icon: <FiZap size={20} />, 
                            label: 'Recent Score', 
                            value: `${recentScore}%`, 
                            color: '#EC4899', 
                            bg: 'rgba(236,72,153,0.1)',
                            gradient: 'linear-gradient(135deg, #EC4899, #DB2777)'
                        },
                        { 
                            icon: <FiAward size={20} />, 
                            label: 'Current Badge', 
                            value: currentBadge, 
                            color: badge.color, 
                            bg: badge.bg,
                            gradient: badge.gradient
                        },
                        { 
                            icon: <FiTrendingUp size={20} />, 
                            label: 'Highest Score', 
                            value: `${stats?.highestScore || 0}%`, 
                            color: '#059669', 
                            bg: 'rgba(5,150,105,0.1)',
                            gradient: 'linear-gradient(135deg, #059669, #047857)'
                        },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -4, boxShadow: `0 12px 30px ${stat.color}20` }}
                            style={{
                                background: colors.surface,
                                borderRadius: '18px',
                                padding: '20px 16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                border: `1px solid ${colors.border}`,
                                transition: 'all 0.3s ease',
                                cursor: 'default',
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
                                background: `${stat.color}06`,
                                pointerEvents: 'none',
                            }} />
                            <div style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '12px',
                                background: stat.bg,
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
                            <div style={{ position: 'relative', zIndex: 1, minWidth: 0 }}>
                                <p style={{
                                    fontSize: '18px',
                                    fontWeight: 800,
                                    color: colors.text,
                                    lineHeight: 1,
                                    background: stat.gradient,
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}>
                                    {stat.value}
                                </p>
                                <p style={{ fontSize: '10px', color: colors.textSecondary, marginTop: '2px' }}>
                                    {stat.label}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* ========== TOPIC PERFORMANCE & HISTORY ========== */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                    gap: '24px',
                    marginBottom: '32px',
                }}>
                    
                    {/* ===== TOPIC PERFORMANCE (NO NAVIGATION) ===== */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '22px',
                            padding: '28px 24px',
                            border: `1px solid ${colors.border}`,
                            boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                            position: 'relative',
                            overflow: 'hidden',
                        }}
                    >
                        <div style={{
                            position: 'absolute',
                            top: '-60px',
                            right: '-60px',
                            width: '150px',
                            height: '150px',
                            borderRadius: '50%',
                            background: 'rgba(13,148,136,0.04)',
                            pointerEvents: 'none',
                        }} />

                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '20px',
                                flexWrap: 'wrap',
                                gap: '10px',
                            }}>
                                <h3 style={{
                                    fontSize: '17px',
                                    fontWeight: 700,
                                    color: colors.text,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                }}>
                                    <div style={{
                                        width: '34px',
                                        height: '34px',
                                        borderRadius: '10px',
                                        background: 'rgba(13,148,136,0.1)',
                                        color: colors.teal,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}>
                                        <FiBarChart2 size={17} />
                                    </div>
                                    Topic Performance
                                    <span style={{
                                        fontSize: '11px',
                                        fontWeight: 400,
                                        color: colors.textMuted,
                                    }}>
                                        ({topicPerformance.length} topics)
                                    </span>
                                </h3>
                                
                                {/* Toggle */}
                                <div style={{
                                    display: 'flex',
                                    background: colors.border,
                                    borderRadius: '10px',
                                    padding: '3px',
                                }}>
                                    <button
                                        onClick={() => setTopicFilter('overall')}
                                        style={{
                                            padding: '5px 14px',
                                            borderRadius: '8px',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            fontFamily: "'Inter', sans-serif",
                                            background: topicFilter === 'overall' ? colors.teal : 'transparent',
                                            color: topicFilter === 'overall' ? '#FFFFFF' : colors.textSecondary,
                                            transition: 'all 0.3s ease',
                                        }}
                                    >
                                        Overall ({topicPerformance.length})
                                    </button>
                                    <button
                                        onClick={() => setTopicFilter('recent')}
                                        style={{
                                            padding: '5px 14px',
                                            borderRadius: '8px',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            fontFamily: "'Inter', sans-serif",
                                            background: topicFilter === 'recent' ? colors.teal : 'transparent',
                                            color: topicFilter === 'recent' ? '#FFFFFF' : colors.textSecondary,
                                            transition: 'all 0.3s ease',
                                        }}
                                    >
                                        Recent (5)
                                    </button>
                                </div>
                            </div>

                            {topicPerformance.length > 0 ? (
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
                                                // ✅ REMOVED onClick - No navigation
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
                                    {topicFilter === 'recent' && topicPerformance.length > 5 && (
                                        <p style={{
                                            fontSize: '11px',
                                            color: colors.textMuted,
                                            textAlign: 'center',
                                            marginTop: '4px',
                                        }}>
                                            Showing 5 most recent topics
                                        </p>
                                    )}
                                </div>
                            ) : (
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
                                            background: colors.teal,
                                            color: '#FFFFFF',
                                            border: 'none',
                                            borderRadius: '10px',
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            fontFamily: "'Inter', sans-serif",
                                        }}
                                    >
                                        Take a Quiz
                                    </motion.button>
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* ===== QUIZ HISTORY ===== */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.25 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '22px',
                            padding: '28px 24px',
                            border: `1px solid ${colors.border}`,
                            boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                            position: 'relative',
                            overflow: 'hidden',
                        }}
                    >
                        <div style={{
                            position: 'absolute',
                            top: '-60px',
                            right: '-60px',
                            width: '150px',
                            height: '150px',
                            borderRadius: '50%',
                            background: 'rgba(217,119,6,0.04)',
                            pointerEvents: 'none',
                        }} />

                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <h3 style={{
                                fontSize: '17px',
                                fontWeight: 700,
                                color: colors.text,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                marginBottom: '20px',
                            }}>
                                <div style={{
                                    width: '34px',
                                    height: '34px',
                                    borderRadius: '10px',
                                    background: 'rgba(217,119,6,0.1)',
                                    color: colors.gold,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    <FiClock size={17} />
                                </div>
                                Quiz History
                                <span style={{
                                    fontSize: '11px',
                                    fontWeight: 400,
                                    color: colors.textMuted,
                                    marginLeft: 'auto',
                                }}>
                                    {stats?.attempts?.length || 0} attempts
                                </span>
                            </h3>

                            {stats?.attempts && stats.attempts.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {stats.attempts.slice(0, 5).map((attempt, i) => {
                                        const attemptBadge = badgeConfig[attempt.badgeEarned] || badgeConfig['Beginner'];
                                        return (
                                            <motion.div
                                                key={i}
                                                initial={{ opacity: 0, x: 10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.06 }}
                                                whileHover={{
                                                    x: 4,
                                                    borderColor: attemptBadge.color,
                                                    boxShadow: `0 4px 16px ${attemptBadge.color}15`,
                                                }}
                                                onClick={() => fetchAttemptDetail(attempt.attemptId)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '14px',
                                                    padding: '12px 14px',
                                                    borderRadius: '12px',
                                                    background: isDark ? 'rgba(255,255,255,0.02)' : '#F8FAFC',
                                                    border: `1px solid ${colors.border}`,
                                                    cursor: 'pointer',
                                                    transition: 'all 0.3s ease',
                                                }}
                                            >
                                                <div style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    borderRadius: '12px',
                                                    background: attemptBadge.bg,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '18px',
                                                    flexShrink: 0,
                                                }}>
                                                    {attemptBadge.icon}
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px',
                                                        flexWrap: 'wrap',
                                                    }}>
                                                        <span style={{
                                                            fontSize: '14px',
                                                            fontWeight: 600,
                                                            color: colors.text,
                                                        }}>
                                                            Score: {attempt.score}%
                                                        </span>
                                                        <span style={{
                                                            fontSize: '10px',
                                                            fontWeight: 500,
                                                            color: attemptBadge.color,
                                                            background: `${attemptBadge.bg}`,
                                                            padding: '2px 10px',
                                                            borderRadius: '10px',
                                                        }}>
                                                            {attempt.badgeEarned}
                                                        </span>
                                                    </div>
                                                    <p style={{
                                                        fontSize: '11px',
                                                        color: colors.textMuted,
                                                        marginTop: '2px',
                                                    }}>
                                                        {attempt.correctAnswers}/{attempt.totalQuestions} correct • 
                                                        {new Date(attempt.completedAt).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric',
                                                        })}
                                                    </p>
                                                </div>
                                                <FiChevronRight size={16} color={colors.textMuted} />
                                            </motion.div>
                                        );
                                    })}
                                    {stats.attempts.length > 5 && (
                                        <p style={{
                                            fontSize: '11px',
                                            color: colors.textMuted,
                                            textAlign: 'center',
                                            marginTop: '4px',
                                        }}>
                                            Showing 5 most recent attempts
                                        </p>
                                    )}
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
                                        }}
                                    >
                                        Take Your First Quiz
                                    </motion.button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* ========== MOTIVATIONAL SECTION ========== */}
                {stats?.attempts && stats.attempts.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        style={{
                            background: `linear-gradient(135deg, ${colors.surface}, ${colors.surfaceAlt})`,
                            borderRadius: '18px',
                            padding: '20px 24px',
                            border: `1px solid ${colors.border}`,
                            textAlign: 'center',
                        }}
                    >
                        <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                            💪 You've completed <strong style={{ color: colors.primary }}>{stats?.totalQuizzes || 0}</strong> quizzes with an average score of{' '}
                            <strong style={{ color: colors.gold }}>{stats?.averageScore || 0}%</strong>.
                            {stats?.averageScore < 60 && ' Keep practicing, you\'re improving!'}
                            {stats?.averageScore >= 60 && stats?.averageScore < 80 && ' Great progress! Keep going!'}
                            {stats?.averageScore >= 80 && ' Excellent work! You\'re mastering C++!'}
                        </p>
                    </motion.div>
                )}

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
                                        transition: 'all 0.3s ease',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = 'rgba(239,68,68,0.1)';
                                        e.currentTarget.style.color = '#EF4444';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = 'none';
                                        e.currentTarget.style.color = colors.textSecondary;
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
                                <div style={{
                                    padding: '12px',
                                    borderRadius: '12px',
                                    background: colors.bg,
                                    border: `1px solid ${colors.border}`,
                                }}>
                                    <p style={{ fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Score
                                    </p>
                                    <p style={{ fontSize: '20px', fontWeight: 700, color: colors.text }}>
                                        {selectedAttempt.score}%
                                    </p>
                                </div>
                                <div style={{
                                    padding: '12px',
                                    borderRadius: '12px',
                                    background: colors.bg,
                                    border: `1px solid ${colors.border}`,
                                }}>
                                    <p style={{ fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Badge Earned
                                    </p>
                                    <p style={{ fontSize: '20px', fontWeight: 700, color: colors.text }}>
                                        {badgeConfig[selectedAttempt.badgeEarned]?.icon} {selectedAttempt.badgeEarned}
                                    </p>
                                </div>
                                <div style={{
                                    padding: '12px',
                                    borderRadius: '12px',
                                    background: colors.bg,
                                    border: `1px solid ${colors.border}`,
                                }}>
                                    <p style={{ fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Correct Answers
                                    </p>
                                    <p style={{ fontSize: '20px', fontWeight: 700, color: colors.emerald }}>
                                        {selectedAttempt.correctAnswers}
                                    </p>
                                </div>
                                <div style={{
                                    padding: '12px',
                                    borderRadius: '12px',
                                    background: colors.bg,
                                    border: `1px solid ${colors.border}`,
                                }}>
                                    <p style={{ fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Total Questions
                                    </p>
                                    <p style={{ fontSize: '20px', fontWeight: 700, color: colors.text }}>
                                        {selectedAttempt.totalQuestions}
                                    </p>
                                </div>
                            </div>

                            {selectedAttempt.responses && selectedAttempt.responses.length > 0 && (
                                <div>
                                    <h4 style={{
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        color: colors.text,
                                        marginBottom: '12px',
                                    }}>
                                        Answer Review
                                    </h4>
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
                                                {r.isCorrect ? (
                                                    <FiCheckCircle size={18} color="#059669" />
                                                ) : (
                                                    <FiXCircle size={18} color="#EF4444" />
                                                )}
                                                <div style={{ flex: 1 }}>
                                                    <p style={{ fontSize: '13px', fontWeight: 500, color: colors.text }}>
                                                        {r.questionText}
                                                    </p>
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
                                    background: colors.teal,
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    transition: 'all 0.3s ease',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(13,148,136,0.3)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                Close
                            </motion.button>
                        </motion.div>
                    </motion.div>
                )}

                {/* ========== CSS ANIMATION ========== */}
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