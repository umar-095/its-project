import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiAward, FiArrowLeft, FiClock
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { progressAPI } from '../services/api';

const Achievements = () => {
    const navigate = useNavigate();
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [achievements, setAchievements] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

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

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        setLoadError('');
        try {
            const response = await progressAPI.getProgress();
            if (!response.data.success) throw new Error('Progress request was unsuccessful');
            setStats(response.data.data);
            setAchievements(response.data.data.achievements || []);
            

        } catch (error) {
            console.error('Error loading achievements:', error);
            setLoadError('Unable to load your achievements. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const unlockedCount = achievements.filter(a => a.unlocked).length;
    const totalCount = achievements.length;
    const progress = totalCount ? Math.round((unlockedCount / totalCount) * 100) : 0;

    const badgeConfig = {
        'Beginner': { bg: '#ECFDF5', color: '#059669', icon: '🌱' },
        'Intermediate': { bg: '#FFFBEB', color: '#D97706', icon: '⭐' },
        'Advanced': { bg: '#EFF6FF', color: '#2563EB', icon: '👑' },
    };

    const currentBadge = stats?.currentBadge || 'Not earned';
    const badge = badgeConfig[currentBadge] || { bg: '#F1F5F9', color: '#64748B', icon: '🎓' };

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

    if (loadError) {
        return (
            <div style={{ minHeight: '100vh', background: colors.bg }}>
                <Navbar />
                <div style={{ maxWidth: '600px', margin: '80px auto', padding: '24px', textAlign: 'center', color: colors.text }}>
                    <p>{loadError}</p>
                    <button onClick={fetchData} style={{ marginTop: '16px', padding: '10px 18px', cursor: 'pointer' }}>Retry</button>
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
                            background: 'linear-gradient(135deg, #D97706, #B45309)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(217,119,6,0.3)',
                        }}>
                            <FiAward size={22} color="#fff" />

                        </div>
                        <div>
                            <h1 style={{ fontSize: '26px', fontWeight: 800, color: colors.text, letterSpacing: '-0.5px' }}>
                                Achievements
                            </h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                                Track your progress and unlock rewards
                            </p>
                        </div>
                    </div>

                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        padding: '12px 20px',
                        borderRadius: '16px',
                        background: colors.surface,
                        border: `1px solid ${colors.border}`,
                    }}>
                        <span style={{ fontSize: '20px' }}>{badge.icon}</span>
                        <div>
                            <p style={{ fontSize: '11px', color: colors.textMuted }}>Current Badge</p>
                            <p style={{ fontSize: '15px', fontWeight: 700, color: colors.text }}>{currentBadge}</p>
                        </div>
                        <div style={{ width: '1px', height: '30px', background: colors.border }} />
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: '20px', fontWeight: 800, color: colors.primary }}>{unlockedCount}</p>
                            <p style={{ fontSize: '10px', color: colors.textMuted }}>Unlocked</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: '20px', fontWeight: 800, color: colors.textMuted }}>{totalCount}</p>
                            <p style={{ fontSize: '10px', color: colors.textMuted }}>Total</p>
                        </div>
                    </div>
                </motion.div>

                {/* Progress */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '18px',
                        padding: '20px 24px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '32px',
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>Achievement Progress</span>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: colors.primary }}>{progress}%</span>
                    </div>
                    <div style={{
                        width: '100%',
                        height: '8px',
                        background: colors.border,
                        borderRadius: '4px',
                        overflow: 'hidden',
                    }}>
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.8 }}
                            style={{
                                height: '100%',
                                borderRadius: '4px',
                                background: `linear-gradient(90deg, #2563EB, #0D9488)`,
                            }}
                        />
                    </div>
                </motion.div>

                {/* Achievements Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                        gap: '20px',
                    }}
                >
                    {achievements.map((ach, i) => (
                        <motion.div
                            key={ach.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            whileHover={{ y: -4, boxShadow: ach.unlocked ? `0 12px 30px ${colors.primary}20` : 'none' }}
                            style={{
                                background: colors.surface,
                                borderRadius: '18px',
                                padding: '20px',
                                border: `1px solid ${ach.unlocked ? colors.primary : colors.border}`,
                                opacity: ach.unlocked ? 1 : 0.6,
                                transition: 'all 0.3s ease',
                                position: 'relative',
                                overflow: 'hidden',
                            }}
                        >
                            {ach.unlocked && (
                                <div style={{
                                    position: 'absolute',
                                    top: '8px',
                                    right: '8px',
                                    background: colors.emerald,
                                    color: '#FFF',
                                    padding: '2px 10px',
                                    borderRadius: '12px',
                                    fontSize: '10px',
                                    fontWeight: 600,
                                }}>
                                    ✅ Unlocked
                                </div>
                            )}
                            {!ach.unlocked && (
                                <div style={{
                                    position: 'absolute',
                                    top: '8px',
                                    right: '8px',
                                    background: colors.border,
                                    color: colors.textMuted,
                                    padding: '2px 10px',
                                    borderRadius: '12px',
                                    fontSize: '10px',
                                    fontWeight: 600,
                                }}>
                                    🔒 Locked
                                </div>
                            )}
                            <div style={{ fontSize: '40px', marginBottom: '8px' }}>{ach.icon}</div>
                            <h3 style={{ fontSize: '16px', fontWeight: 700, color: ach.unlocked ? colors.text : colors.textMuted }}>
                                {ach.title}
                            </h3>
                            <p style={{ fontSize: '13px', color: ach.unlocked ? colors.textSecondary : colors.textMuted }}>
                                {ach.desc}
                            </p>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginTop: '12px',
                                paddingTop: '12px',
                                borderTop: `1px solid ${colors.border}`,
                            }}>
                                {ach.unlocked ? (
                                    <span style={{ fontSize: '12px', color: colors.textMuted }}>
                                        <FiClock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                                        {new Date(ach.unlockedAt).toLocaleDateString()}
                                    </span>
                                ) : (
                                    <span style={{ fontSize: '12px', color: colors.textMuted }}>Not yet unlocked</span>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

            </div>
        </div>
    );
};

export default Achievements;