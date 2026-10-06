import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiUser, FiMail, FiAward, FiStar, FiTrendingUp,
    FiArrowLeft, FiBarChart2, FiClock, FiZap,
    FiBookOpen, FiTarget, FiShield, FiCpu,
    FiCheckCircle, FiXCircle, FiCalendar, FiMapPin,
    FiGlobe, FiSettings, FiLogOut, FiEdit2,
    FiTrophy, FiUsers, FiCode, FiDownload,FiMessageSquare 
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { progressAPI } from '../services/api';
import { toast } from 'react-toastify';

const Profile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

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
        'Beginner': { bg: '#ECFDF5', color: '#059669', icon: '🌱', label: 'Beginner', gradient: 'linear-gradient(135deg, #059669, #047857)' },
        'Intermediate': { bg: '#FFFBEB', color: '#D97706', icon: '⭐', label: 'Intermediate', gradient: 'linear-gradient(135deg, #D97706, #B45309)' },
        'Advanced': { bg: '#EFF6FF', color: '#2563EB', icon: '👑', label: 'Advanced', gradient: 'linear-gradient(135deg, #2563EB, #1D4ED8)' },
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await progressAPI.getProgress();
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.log('Loading data...');
        } finally {
            setLoading(false);
        }
    };

    const currentBadge = stats?.currentBadge || 'Beginner';
    const badge = badgeConfig[currentBadge] || badgeConfig['Beginner'];

    const statsData = [
        { label: 'Total Quizzes', value: stats?.totalQuizzes || 0, icon: <FiBarChart2 size={16} />, color: colors.primary },
        { label: 'Average Score', value: `${stats?.averageScore || 0}%`, icon: <FiTarget size={16} />, color: colors.gold },
        { label: 'Highest Score', value: `${stats?.highestScore || 0}%`, icon: <FiTrendingUp size={16} />, color: colors.emerald },
        { label: 'Learning Time', value: '2.5 hrs', icon: <FiClock size={16} />, color: colors.purple },
    ];

    const strengths = ['Variables', 'Data Types', 'Control Flow'];
    const weaknesses = ['Pointers', 'Memory Management', 'Templates'];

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

    return (
        <div style={{ minHeight: '100vh', background: colors.bg, transition: 'background 0.4s ease' }}>
            <Navbar />
            
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '28px 24px 48px' }}>
                
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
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
                                fontFamily: "'Inter', sans-serif",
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
                            <FiUser size={22} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '26px', fontWeight: 800, color: colors.text, letterSpacing: '-0.5px' }}>
                                My Profile
                            </h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                                View and manage your learning progress
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/settings')}
                            style={{
                                padding: '10px 20px',
                                background: colors.surface,
                                border: `1px solid ${colors.border}`,
                                borderRadius: '12px',
                                color: colors.text,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '14px',
                                fontWeight: 500,
                            }}
                        >
                            <FiSettings size={18} /> Settings
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { logout(); navigate('/login'); }}
                            style={{
                                padding: '10px 20px',
                                background: 'rgba(239,68,68,0.1)',
                                border: `1px solid rgba(239,68,68,0.2)`,
                                borderRadius: '12px',
                                color: '#EF4444',
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '14px',
                                fontWeight: 500,
                            }}
                        >
                            <FiLogOut size={18} /> Logout
                        </motion.button>
                    </div>
                </motion.div>

                {/* Profile Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '24px',
                        padding: '32px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '32px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '32px',
                        alignItems: 'center',
                    }}
                >
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '24px',
                        flex: 1,
                        minWidth: '280px',
                    }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '36px',
                            boxShadow: '0 8px 30px rgba(37,99,235,0.3)',
                            flexShrink: 0,
                        }}>
                            {badge.icon}
                        </div>
                        <div>
                            <h2 style={{ fontSize: '22px', fontWeight: 700, color: colors.text, marginBottom: '2px' }}>
                                {user?.name || 'Student'}
                            </h2>
                            <p style={{ fontSize: '14px', color: colors.textSecondary, display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <FiMail size={14} /> {user?.email || 'student@example.com'}
                            </p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                                <span style={{
                                    padding: '3px 12px',
                                    borderRadius: '12px',
                                    background: badge.bg,
                                    color: badge.color,
                                    fontSize: '12px',
                                    fontWeight: 600,
                                }}>
                                    {badge.label}
                                </span>
                                <span style={{
                                    padding: '3px 12px',
                                    borderRadius: '12px',
                                    background: 'rgba(37,99,235,0.1)',
                                    color: colors.primary,
                                    fontSize: '12px',
                                    fontWeight: 600,
                                }}>
                                    Level {Math.floor((stats?.totalQuizzes || 0) / 5) + 1}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                        <div style={{
                            padding: '12px 20px',
                            borderRadius: '12px',
                            background: isDark ? 'rgba(255,255,255,0.03)' : '#F8FAFC',
                            border: `1px solid ${colors.border}`,
                            textAlign: 'center',
                        }}>
                            <span style={{ fontSize: '20px' }}>⭐</span>
                            <p style={{ fontSize: '20px', fontWeight: 700, color: colors.text }}>
                                {stats?.totalQuizzes || 0}
                            </p>
                            <p style={{ fontSize: '11px', color: colors.textMuted }}>Quizzes</p>
                        </div>
                        <div style={{
                            padding: '12px 20px',
                            borderRadius: '12px',
                            background: isDark ? 'rgba(255,255,255,0.03)' : '#F8FAFC',
                            border: `1px solid ${colors.border}`,
                            textAlign: 'center',
                        }}>
                            <span style={{ fontSize: '20px' }}>🏆</span>
                            <p style={{ fontSize: '20px', fontWeight: 700, color: colors.text }}>
                                {stats?.currentBadge || 'Beginner'}
                            </p>
                            <p style={{ fontSize: '11px', color: colors.textMuted }}>Badge</p>
                        </div>
                        <div style={{
                            padding: '12px 20px',
                            borderRadius: '12px',
                            background: isDark ? 'rgba(255,255,255,0.03)' : '#F8FAFC',
                            border: `1px solid ${colors.border}`,
                            textAlign: 'center',
                        }}>
                            <span style={{ fontSize: '20px' }}>🔥</span>
                            <p style={{ fontSize: '20px', fontWeight: 700, color: colors.text }}>
                                16
                            </p>
                            <p style={{ fontSize: '11px', color: colors.textMuted }}>Day Streak</p>
                        </div>
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '16px',
                        marginBottom: '32px',
                    }}
                >
                    {statsData.map((stat, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -4 }}
                            style={{
                                background: colors.surface,
                                borderRadius: '16px',
                                padding: '18px 20px',
                                border: `1px solid ${colors.border}`,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '14px',
                            }}
                        >
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '10px',
                                background: `${stat.color}15`,
                                color: stat.color,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                {stat.icon}
                            </div>
                            <div>
                                <p style={{ fontSize: '18px', fontWeight: 700, color: colors.text }}>{stat.value}</p>
                                <p style={{ fontSize: '11px', color: colors.textSecondary }}>{stat.label}</p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Strengths & Weaknesses */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '24px',
                    marginBottom: '32px',
                }}>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '20px',
                            padding: '24px',
                            border: `1px solid ${colors.border}`,
                        }}
                    >
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: colors.text, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FiCheckCircle size={18} color={colors.emerald} /> Strengths
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {strengths.map((s, i) => (
                                <span key={i} style={{
                                    padding: '6px 14px',
                                    borderRadius: '20px',
                                    background: isDark ? 'rgba(5,150,105,0.15)' : '#ECFDF5',
                                    color: colors.emerald,
                                    fontSize: '13px',
                                    fontWeight: 500,
                                }}>
                                    ✅ {s}
                                </span>
                            ))}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.35 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '20px',
                            padding: '24px',
                            border: `1px solid ${colors.border}`,
                        }}
                    >
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: colors.text, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FiXCircle size={18} color={colors.rose} /> Areas for Improvement
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {weaknesses.map((w, i) => (
                                <span key={i} style={{
                                    padding: '6px 14px',
                                    borderRadius: '20px',
                                    background: isDark ? 'rgba(239,68,68,0.15)' : '#FEF2F2',
                                    color: colors.rose,
                                    fontSize: '13px',
                                    fontWeight: 500,
                                }}>
                                    📚 {w}
                                </span>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Recent Activity */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '20px',
                        padding: '24px',
                        border: `1px solid ${colors.border}`,
                    }}
                >
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: colors.text, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FiClock size={18} color={colors.gold} /> Recent Activity
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {[
                            { icon: <FiCheckCircle size={14} color={colors.emerald} />, text: 'Completed Quiz - 85%', time: 'Today, 2:30 PM' },
                            { icon: <FiMessageSquare size={14} color={colors.primary} />, text: 'AI Conversation: Pointers', time: 'Yesterday, 4:15 PM' },
                            { icon: <FiAward size={14} color={colors.gold} />, text: 'Achievement Unlocked: First Steps', time: 'Yesterday, 10:00 AM' },
                            { icon: <FiBookOpen size={14} color={colors.purple} />, text: 'Started new topic: Arrays', time: '2 days ago, 8:30 PM' },
                        ].map((activity, i) => (
                            <div key={i} style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '10px 14px',
                                borderRadius: '10px',
                                background: isDark ? 'rgba(255,255,255,0.02)' : '#F8FAFC',
                                border: `1px solid ${colors.border}`,
                            }}>
                                {activity.icon}
                                <span style={{ fontSize: '13px', color: colors.text, flex: 1 }}>{activity.text}</span>
                                <span style={{ fontSize: '11px', color: colors.textMuted }}>{activity.time}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>

            </div>
        </div>
    );
};

export default Profile;