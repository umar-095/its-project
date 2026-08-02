import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiTarget, FiStar, FiAward, FiArrowRight, FiBarChart2,
    FiCalendar, FiTrendingUp, FiArrowLeft, FiActivity,
    FiChevronRight, FiClock, FiCheckCircle, FiXCircle
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { progressAPI } from '../services/api';


const Progress = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const isDark = theme === 'dark';
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedAttempt, setSelectedAttempt] = useState(null);
    const [topicFilter, setTopicFilter] = useState('overall'); // 'overall' or 'recent'

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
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
        'Beginner': { bg: '#ECFDF5', color: '#059669', icon: '🌱' },
        'Intermediate': { bg: '#FFFBEB', color: '#D97706', icon: '⭐' },
        'Advanced': { bg: '#EFF6FF', color: '#2563EB', icon: '👑' },
    };

    useEffect(() => {
        fetchProgress();
    }, []);

    const fetchProgress = async () => {
        setLoading(true);
        try {
            const response = await progressAPI.getProgress();
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.log('Loading progress...');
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

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', background: colors.bg }}>
                <Navbar />
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                    <div style={{
                        width: '48px', height: '48px',
                        border: '4px solid #E2E8F0',
                        borderTop: '4px solid #2563EB',
                        borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite',
                    }} />
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <Navbar />
            
            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px 48px' }}>
                
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '14px' }}
                >
                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            background: colors.surface, border: `1px solid ${colors.border}`,
                            borderRadius: '10px', padding: '8px 12px', cursor: 'pointer',
                            color: colors.textSecondary, display: 'flex', alignItems: 'center',
                        }}
                    >
                        <FiArrowLeft size={18} />
                    </button>
                    <div style={{
                        width: '44px', height: '44px', borderRadius: '14px',
                        background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 8px 20px rgba(37,99,235,0.3)',
                    }}>
                        <FiTrendingUp size={22} color="#fff" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '26px', fontWeight: 800, color: colors.text }}>
                            Your Progress
                        </h1>
                        <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                            Track your C++ learning journey
                        </p>
                    </div>
                </motion.div>

                {/* Stats Overview */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: '16px',
                        marginBottom: '28px',
                    }}
                >
                    {[
                        { icon: <FiTarget size={20} />, label: 'Total Quizzes', value: stats?.totalQuizzes || 0, color: colors.primary, bg: '#EFF6FF' },
                        { icon: <FiStar size={20} />, label: 'Average Score', value: `${stats?.averageScore || 0}%`, color: colors.gold, bg: '#FFFBEB' },
                        { icon: <FiAward size={20} />, label: 'Current Badge', value: stats?.currentBadge || 'None', color: badgeConfig[stats?.currentBadge]?.color || colors.text, bg: badgeConfig[stats?.currentBadge]?.bg || '#F1F5F9', icon: badgeConfig[stats?.currentBadge]?.icon },
                        { icon: <FiArrowRight size={20} />, label: 'Highest Score', value: `${stats?.highestScore || 0}%`, color: colors.emerald, bg: '#ECFDF5' },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -4 }}
                            style={{
                                background: colors.surface,
                                borderRadius: '18px',
                                padding: '22px 20px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '16px',
                                border: `1px solid ${colors.border}`,
                                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                                transition: 'all 0.3s ease',
                            }}
                        >
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '14px',
                                background: stat.bg, color: stat.color,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                {stat.icon ? <span style={{ fontSize: '22px' }}>{stat.icon}</span> : stat.icon}
                                {!stat.icon && stat.icon}
                            </div>
                            <div>
                                <p style={{ fontSize: '22px', fontWeight: 800, color: colors.text }}>{stat.value}</p>
                                <p style={{ fontSize: '12px', color: colors.textSecondary }}>{stat.label}</p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Topic Performance & Attempt History */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
                    gap: '24px',
                    marginBottom: '28px',
                }}>
                    
                    {/* Topic Performance */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
                        style={{ background: colors.surface, borderRadius: '20px', padding: '26px', border: `1px solid ${colors.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ fontSize: '17px', fontWeight: 700, color: colors.text, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiBarChart2 size={18} color={colors.teal} /> Topic Performance
                            </h3>
                            
                            {/* Toggle: Overall / Recent */}
                            <div style={{ display: 'flex', background: colors.border, borderRadius: '10px', padding: '3px' }}>
                                <button onClick={() => setTopicFilter('overall')}
                                    style={{ padding: '6px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 600, fontFamily: "'Inter', sans-serif",
                                        background: topicFilter === 'overall' ? colors.teal : 'transparent',
                                        color: topicFilter === 'overall' ? '#FFFFFF' : colors.textSecondary, transition: 'all 0.3s ease' }}>
                                    Overall
                                </button>
                                <button onClick={() => setTopicFilter('recent')}
                                    style={{ padding: '6px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 600, fontFamily: "'Inter', sans-serif",
                                        background: topicFilter === 'recent' ? colors.teal : 'transparent',
                                        color: topicFilter === 'recent' ? '#FFFFFF' : colors.textSecondary, transition: 'all 0.3s ease' }}>
                                    Recent
                                </button>
                            </div>
                        </div>

                        {stats?.topicPerformance && stats.topicPerformance.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                {/* Show all or just last 5 based on filter */}
                                {(topicFilter === 'overall' ? stats.topicPerformance : stats.topicPerformance.slice(0, 5)).map((topic, i) => (
                                    <div key={i}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                            <span style={{ fontSize: '13px', fontWeight: 600, color: colors.text, textTransform: 'capitalize' }}>{topic.concept}</span>
                                            <span style={{ fontSize: '13px', fontWeight: 700, color: topic.accuracy >= 60 ? colors.emerald : colors.rose }}>{topic.accuracy}%</span>
                                        </div>
                                        <div style={{ width: '100%', height: '7px', background: colors.border, borderRadius: '4px', overflow: 'hidden' }}>
                                            <motion.div style={{ height: '100%', borderRadius: '4px', background: topic.accuracy >= 60 ? `linear-gradient(90deg, ${colors.emerald}, #10B981)` : `linear-gradient(90deg, ${colors.rose}, #F97316)` }}
                                                initial={{ width: 0 }} animate={{ width: `${topic.accuracy}%` }} transition={{ duration: 0.7, delay: i * 0.1 }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                <FiBarChart2 size={40} color={colors.textMuted} style={{ marginBottom: '12px', opacity: 0.3 }} />
                                <p style={{ color: colors.textMuted, fontSize: '14px' }}>Complete quizzes to see topic performance!</p>
                            </div>
                        )}
                    </motion.div>

                    {/* Attempt History */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '20px',
                            padding: '26px',
                            border: `1px solid ${colors.border}`,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        }}
                    >
                        <h3 style={{
                            fontSize: '17px', fontWeight: 700, color: colors.text,
                            marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px',
                        }}>
                            <FiCalendar size={18} color={colors.gold} /> Quiz History
                        </h3>
                        {stats?.attempts && stats.attempts.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {stats.attempts.map((attempt, i) => (
                                    <motion.div
                                        key={i}
                                        whileHover={{ x: 3, background: isDark ? '#1E293B' : '#F8FAFC' }}
                                        onClick={() => fetchAttemptDetail(attempt.attemptId)}
                                        style={{
                                            display: 'flex', alignItems: 'center', gap: '14px',
                                            padding: '12px 10px', borderRadius: '12px',
                                            borderBottom: i < stats.attempts.length - 1 ? `1px solid ${colors.border}` : 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                        }}
                                    >
                                        <div style={{
                                            width: '42px', height: '42px', borderRadius: '12px',
                                            background: badgeConfig[attempt.badgeEarned]?.bg || '#ECFDF5',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '20px', flexShrink: 0,
                                        }}>
                                            {badgeConfig[attempt.badgeEarned]?.icon || '🌱'}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>
                                                Score: {attempt.score}% • {attempt.correctAnswers}/{attempt.totalQuestions} correct
                                            </p>
                                            <p style={{ fontSize: '11px', color: colors.textMuted, marginTop: '2px' }}>
                                                Badge: {attempt.badgeEarned} • {new Date(attempt.completedAt).toLocaleDateString('en-US', {
                                                    month: 'short', day: 'numeric', year: 'numeric',
                                                })}
                                            </p>
                                        </div>
                                        <FiChevronRight size={16} color={colors.textMuted} />
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                <FiCalendar size={40} color={colors.textMuted} style={{ marginBottom: '12px', opacity: 0.3 }} />
                                <p style={{ color: colors.textMuted, fontSize: '14px' }}>
                                    No quiz attempts yet. Start your first quiz!
                                </p>
                            </div>
                        )}
                    </motion.div>
                </div>

                {/* Attempt Detail Modal */}
                {selectedAttempt && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{
                            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            zIndex: 1000, padding: '20px',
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
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.text }}>
                                    Attempt Details
                                </h3>
                                <button
                                    onClick={() => setSelectedAttempt(null)}
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: colors.textSecondary, fontSize: '20px',
                                    }}
                                >
                                    ✕
                                </button>
                            </div>
                            <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '16px' }}>
                                Score: {selectedAttempt.score}% • Badge: {selectedAttempt.badgeEarned} • {selectedAttempt.correctAnswers}/{selectedAttempt.totalQuestions} correct
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {selectedAttempt.responses?.map((r, i) => (
                                    <div key={i} style={{
                                        display: 'flex', alignItems: 'center', gap: '12px',
                                        padding: '10px 14px', borderRadius: '10px',
                                        background: r.isCorrect ? '#ECFDF5' : '#FEF2F2',
                                        border: `1px solid ${r.isCorrect ? '#A7F3D0' : '#FECACA'}`,
                                    }}>
                                        {r.isCorrect ? (
                                            <FiCheckCircle size={18} color="#059669" />
                                        ) : (
                                            <FiXCircle size={18} color="#EF4444" />
                                        )}
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: '13px', fontWeight: 600, color: colors.text }}>
                                                {r.questionText}
                                            </p>
                                            <p style={{ fontSize: '11px', color: colors.textMuted }}>
                                                Your answer: {r.selectedOption} | Correct: {r.correctAnswer}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Progress;