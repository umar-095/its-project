import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiAward, FiArrowLeft, FiClock, FiRefreshCw, FiZap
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
    const [refreshError, setRefreshError] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [activeFilter, setActiveFilter] = useState('all');
    const requestInFlight = useRef(false);
    const hasLoadedData = useRef(false);
    const isMounted = useRef(true);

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

    const fetchData = useCallback(async () => {
        if (requestInFlight.current) return;
        requestInFlight.current = true;
        if (hasLoadedData.current) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }
        try {
            const response = await progressAPI.getProgress();
            if (!response.data.success) throw new Error('Progress request was unsuccessful');
            if (!isMounted.current) return;
            hasLoadedData.current = true;
            setStats(response.data.data);
            setAchievements(response.data.data.achievements || []);
            setLastUpdated(new Date());
            setLoadError('');
            setRefreshError('');
        } catch (error) {
            console.error('Error loading achievements:', error);
            if (isMounted.current) {
                if (hasLoadedData.current) {
                    setRefreshError('Live updates are unavailable. Retrying automatically.');
                } else {
                    setLoadError('Unable to load your achievements. Please try again.');
                }
            }
        } finally {
            requestInFlight.current = false;
            if (isMounted.current) {
                setLoading(false);
                setRefreshing(false);
            }
        }
    }, []);

    useEffect(() => {
        isMounted.current = true;
        fetchData();
        const intervalId = window.setInterval(fetchData, 30000);
        const refreshWhenVisible = () => {
            if (document.visibilityState === 'visible') fetchData();
        };
        window.addEventListener('focus', refreshWhenVisible);
        document.addEventListener('visibilitychange', refreshWhenVisible);

        return () => {
            isMounted.current = false;
            window.clearInterval(intervalId);
            window.removeEventListener('focus', refreshWhenVisible);
            document.removeEventListener('visibilitychange', refreshWhenVisible);
        };
    }, [fetchData]);

    const unlockedCount = achievements.filter(a => a.unlocked).length;
    const totalCount = achievements.length;
    const progress = totalCount ? Math.round((unlockedCount / totalCount) * 100) : 0;
    const achievementPoints = stats?.achievementPoints || 0;
    const earnedAchievements = achievements.filter(achievement => achievement.unlocked);
    const lockedAchievements = achievements.filter(achievement => !achievement.unlocked);
    const nextAchievement = lockedAchievements.find(achievement => achievement.current > 0) || lockedAchievements[0];
    const visibleAchievements = activeFilter === 'unlocked'
        ? earnedAchievements
        : activeFilter === 'locked'
            ? lockedAchievements
            : achievements;
    const learningHours = Math.floor((stats?.learningTimeSeconds || 0) / 3600);
    const learningMinutes = Math.floor(((stats?.learningTimeSeconds || 0) % 3600) / 60);
    const tierColors = {
        Bronze: '#B45309',
        Silver: '#64748B',
        Gold: '#D97706',
        Platinum: '#7C3AED',
    };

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
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px',
                        marginTop: '14px',
                    }}>
                        <span role="status" aria-live="polite" style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '12px',
                            color: refreshError ? colors.gold : colors.textSecondary,
                        }}>
                            <span style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: refreshError ? colors.gold : colors.emerald,
                            }} />
                            {refreshError || (refreshing
                                ? 'Syncing your latest achievements…'
                                : lastUpdated
                                    ? `Live updates · checked ${lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
                                    : 'Live updates enabled')}
                        </span>
                        <button
                            type="button"
                            onClick={fetchData}
                            disabled={refreshing}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '7px',
                                padding: '7px 10px',
                                border: `1px solid ${colors.border}`,
                                borderRadius: '9px',
                                background: colors.surface,
                                color: colors.textSecondary,
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: refreshing ? 'wait' : 'pointer',
                                opacity: refreshing ? 0.65 : 1,
                            }}
                        >
                            <FiRefreshCw size={13} /> Refresh
                        </button>
                    </div>
                    {refreshError && (
                        <button
                            type="button"
                            onClick={fetchData}
                            style={{
                                marginTop: '8px',
                                padding: 0,
                                border: 'none',
                                background: 'none',
                                color: colors.primary,
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                            }}
                        >
                            Retry now
                        </button>
                    )}
                </motion.div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                    gap: '14px',
                    marginBottom: '24px',
                }}>
                    {[
                        { label: 'Achievement XP', value: achievementPoints.toLocaleString(), detail: 'Points earned', icon: <FiZap size={19} />, color: colors.gold },
                        { label: 'Milestones earned', value: `${unlockedCount} / ${totalCount}`, detail: 'Personal bests unlocked', icon: <FiAward size={19} />, color: colors.purple },
                        { label: 'Learning time', value: `${learningHours}h ${learningMinutes}m`, detail: 'Time spent in quizzes', icon: <FiClock size={19} />, color: colors.teal },
                    ].map((item, index) => (
                        <motion.div
                            key={item.label}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.12 + index * 0.06 }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '14px',
                                padding: '18px',
                                background: colors.surface,
                                border: `1px solid ${colors.border}`,
                                borderRadius: '16px',
                            }}
                        >
                            <div style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '12px',
                                display: 'grid',
                                placeItems: 'center',
                                color: item.color,
                                background: `${item.color}15`,
                                flexShrink: 0,
                            }}>
                                {item.icon}
                            </div>
                            <div>
                                <p style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '3px' }}>{item.label}</p>
                                <p style={{ fontSize: '20px', fontWeight: 800, color: colors.text, lineHeight: 1.1 }}>{item.value}</p>
                                <p style={{ fontSize: '11px', color: colors.textSecondary, marginTop: '4px' }}>{item.detail}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {nextAchievement && (
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '18px',
                            padding: '22px 24px',
                            marginBottom: '28px',
                            borderRadius: '18px',
                            background: isDark
                                ? 'linear-gradient(120deg, rgba(37,99,235,0.18), rgba(124,58,237,0.12))'
                                : 'linear-gradient(120deg, #EFF6FF, #F5F3FF)',
                            border: `1px solid ${isDark ? '#334B78' : '#DCE5FF'}`,
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                display: 'grid',
                                placeItems: 'center',
                                borderRadius: '14px',
                                background: colors.surface,
                                fontSize: '25px',
                            }}>
                                {nextAchievement.icon}
                            </div>
                            <div>
                                <p style={{ fontSize: '11px', fontWeight: 700, color: colors.primary, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                                    {lockedAchievements.length === 1 ? 'Final milestone' : 'Your next milestone'}
                                </p>
                                <h2 style={{ fontSize: '17px', fontWeight: 800, color: colors.text, marginBottom: '3px' }}>{nextAchievement.title}</h2>
                                <p style={{ fontSize: '13px', color: colors.textSecondary }}>{nextAchievement.desc}</p>
                            </div>
                        </div>
                        <div style={{ minWidth: '190px', flex: '0 1 260px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '7px' }}>
                                <span style={{ fontSize: '12px', color: colors.textSecondary }}>Progress</span>
                                <span style={{ fontSize: '12px', fontWeight: 700, color: colors.text }}>
                                    {nextAchievement.metric === 'learningSeconds'
                                        ? `${Math.floor(nextAchievement.current / 60)} / ${Math.floor(nextAchievement.target / 60)} min`
                                        : `${Math.min(nextAchievement.current, nextAchievement.target)} / ${nextAchievement.target}`}
                                </span>
                            </div>
                            <div style={{ height: '8px', borderRadius: '99px', background: colors.border, overflow: 'hidden' }}>
                                <div style={{
                                    width: `${Math.min(100, Math.round((nextAchievement.current / nextAchievement.target) * 100))}%`,
                                    height: '100%',
                                    borderRadius: '99px',
                                    background: 'linear-gradient(90deg, #2563EB, #7C3AED)',
                                    transition: 'width 0.4s ease',
                                }} />
                            </div>
                            <p style={{ fontSize: '11px', color: colors.textSecondary, marginTop: '7px' }}>
                                {nextAchievement.points} XP when you unlock it
                            </p>
                        </div>
                    </motion.div>
                )}
                {!nextAchievement && totalCount > 0 && (
                    <div role="status" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '18px 20px',
                        marginBottom: '28px',
                        borderRadius: '16px',
                        background: isDark ? 'rgba(5,150,105,0.12)' : '#ECFDF5',
                        border: `1px solid ${isDark ? 'rgba(5,150,105,0.35)' : '#A7F3D0'}`,
                        color: isDark ? '#6EE7B7' : '#047857',
                        fontSize: '14px',
                    }}>
                        <FiAward size={20} />
                        <span><strong>Collection complete.</strong> You have earned all available milestones and {achievementPoints} XP.</span>
                    </div>
                )}

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '16px',
                }}>
                    <div>
                        <h2 style={{ fontSize: '18px', fontWeight: 800, color: colors.text }}>Milestone collection</h2>
                        <p style={{ fontSize: '13px', color: colors.textSecondary, marginTop: '3px' }}>
                            Earn XP by building consistency, mastery, and learning time.
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', padding: '4px', borderRadius: '11px', background: colors.surfaceAlt, border: `1px solid ${colors.border}` }}>
                        {[
                            { id: 'all', label: 'All', count: totalCount },
                            { id: 'unlocked', label: 'Earned', count: unlockedCount },
                            { id: 'locked', label: 'Locked', count: totalCount - unlockedCount },
                        ].map(filter => (
                            <button
                                key={filter.id}
                                type="button"
                                aria-pressed={activeFilter === filter.id}
                                onClick={() => setActiveFilter(filter.id)}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '7px 10px',
                                    border: 'none',
                                    borderRadius: '8px',
                                    background: activeFilter === filter.id ? colors.surface : 'transparent',
                                    color: activeFilter === filter.id ? colors.text : colors.textSecondary,
                                    boxShadow: activeFilter === filter.id ? '0 1px 4px rgba(15,23,42,0.12)' : 'none',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                }}
                            >
                                {filter.label}
                                <span style={{ color: colors.textMuted, fontSize: '11px' }}>{filter.count}</span>
                            </button>
                        ))}
                    </div>
                </div>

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
                    {visibleAchievements.map((ach, i) => (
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
                                border: `1px solid ${ach.unlocked ? `${tierColors[ach.tier] || colors.primary}70` : colors.border}`,
                                transition: 'all 0.3s ease',
                                position: 'relative',
                                overflow: 'hidden',
                            }}
                        >
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '8px',
                                marginBottom: '17px',
                            }}>
                                <span style={{ fontSize: '11px', fontWeight: 700, color: colors.textSecondary }}>{ach.category}</span>
                                <span style={{
                                    padding: '4px 8px',
                                    borderRadius: '99px',
                                    background: `${tierColors[ach.tier] || colors.textMuted}15`,
                                    color: tierColors[ach.tier] || colors.textMuted,
                                    fontSize: '10px',
                                    fontWeight: 800,
                                }}>
                                    {ach.tier}
                                </span>
                            </div>
                            {ach.unlocked && (
                                <div style={{
                                    position: 'absolute',
                                    top: '54px',
                                    right: '20px',
                                    color: colors.emerald,
                                    fontSize: '10px',
                                    fontWeight: 700,
                                }}>
                                    ✓ EARNED
                                </div>
                            )}
                            {!ach.unlocked && (
                                <div style={{
                                    position: 'absolute',
                                    top: '54px',
                                    right: '20px',
                                    color: colors.textMuted,
                                    fontSize: '10px',
                                    fontWeight: 700,
                                }}>
                                    LOCKED
                                </div>
                            )}
                            <div style={{
                                width: '54px',
                                height: '54px',
                                display: 'grid',
                                placeItems: 'center',
                                borderRadius: '16px',
                                background: `${tierColors[ach.tier] || colors.primary}12`,
                                fontSize: '29px',
                                marginBottom: '12px',
                                filter: ach.unlocked ? 'none' : 'grayscale(0.65)',
                            }}>
                                {ach.icon}
                            </div>
                            <h3 style={{ fontSize: '16px', fontWeight: 800, color: colors.text, marginBottom: '5px' }}>
                                {ach.title}
                            </h3>
                            <p style={{ fontSize: '13px', color: colors.textSecondary, minHeight: '36px' }}>
                                {ach.desc}
                            </p>
                            {!ach.unlocked && (
                                <div style={{ marginTop: '15px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                        <span style={{ fontSize: '11px', color: colors.textMuted }}>Progress</span>
                                        <span style={{ fontSize: '11px', fontWeight: 700, color: colors.textSecondary }}>
                                            {ach.metric === 'learningSeconds'
                                                ? `${Math.floor(ach.current / 60)} / ${Math.floor(ach.target / 60)} min`
                                                : `${Math.min(ach.current, ach.target)} / ${ach.target}`}
                                        </span>
                                    </div>
                                    <div style={{ height: '6px', borderRadius: '99px', background: colors.border, overflow: 'hidden' }}>
                                        <div style={{
                                            width: `${Math.min(100, Math.round((ach.current / ach.target) * 100))}%`,
                                            height: '100%',
                                            borderRadius: '99px',
                                            background: `linear-gradient(90deg, ${tierColors[ach.tier] || colors.primary}, ${colors.teal})`,
                                        }} />
                                    </div>
                                </div>
                            )}
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '8px',
                                marginTop: '16px',
                                paddingTop: '12px',
                                borderTop: `1px solid ${colors.border}`,
                            }}>
                                {ach.unlocked ? (
                                    <span style={{ fontSize: '12px', color: colors.textMuted }}>
                                        <FiClock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                                        {ach.unlockedAt && !Number.isNaN(new Date(ach.unlockedAt).getTime())
                                            ? new Date(ach.unlockedAt).toLocaleString([], {
                                                dateStyle: 'medium',
                                                timeStyle: 'short',
                                            })
                                            : 'Unlock time unavailable'}
                                    </span>
                                ) : (
                                    <span style={{ fontSize: '12px', color: colors.textMuted }}>Keep progressing</span>
                                )}
                                <span style={{
                                    whiteSpace: 'nowrap',
                                    padding: '5px 8px',
                                    borderRadius: '8px',
                                    background: isDark ? 'rgba(255,255,255,0.05)' : '#F8FAFC',
                                    color: colors.textSecondary,
                                    fontSize: '11px',
                                    fontWeight: 800,
                                }}>+{ach.points} XP</span>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
                {visibleAchievements.length === 0 && (
                    <div style={{
                        padding: '36px 20px',
                        textAlign: 'center',
                        color: colors.textSecondary,
                        background: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: '16px',
                    }}>
                        {activeFilter === 'unlocked'
                            ? 'Your first achievement is waiting. Complete a quiz to get started.'
                            : activeFilter === 'locked'
                                ? 'You have unlocked every achievement. Excellent work!'
                                : 'Your achievement collection is not available right now.'}
                    </div>
                )}

            </div>
        </div>
    );
};

export default Achievements;