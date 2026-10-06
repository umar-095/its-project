import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiBookOpen, FiCpu, FiTrendingUp, FiStar,
    FiArrowLeft, FiClock, FiExternalLink, FiCheck,
    FiRefreshCw, FiBarChart2, FiTarget, FiZap,
    FiCheckCircle, FiXCircle, FiAlertCircle
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { recommendationAPI, progressAPI } from '../services/api';
import { toast } from 'react-toastify';

const Recommendations = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const isDark = theme === 'dark';
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [recommendations, setRecommendations] = useState([]);
    const [stats, setStats] = useState(null);
    const [hasAttempts, setHasAttempts] = useState(false);
    const [latestAttemptDetail, setLatestAttemptDetail] = useState(null);
    const [latestTopics, setLatestTopics] = useState([]);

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
        'Beginner': { bg: '#ECFDF5', color: '#059669', icon: '🌱' },
        'Intermediate': { bg: '#FFFBEB', color: '#D97706', icon: '⭐' },
        'Advanced': { bg: '#EFF6FF', color: '#2563EB', icon: '👑' },
    };

    useEffect(() => {
        fetchData();
    }, []);

    // ============================================================
    // FETCH DATA
    // ============================================================
    const fetchData = async () => {
        setLoading(true);
        try {
            // 1. Fetch progress summary
            const progressRes = await progressAPI.getProgress();
            if (progressRes.data.success) {
                const data = progressRes.data.data;
                setStats(data);
                const attemptsExist = (data.attempts?.length || 0) > 0;
                setHasAttempts(attemptsExist);

                // 2. If attempts exist, fetch latest attempt's full detail
                if (attemptsExist) {
                    const latestAttemptId = data.attempts[0]?.attemptId || data.attempts[0]?._id;
                    if (latestAttemptId) {
                        await fetchLatestAttemptDetail(latestAttemptId);
                    }
                }
            }

            // 3. Fetch existing recommendations
            const recRes = await recommendationAPI.getRecommendations();
            if (recRes.data.success) {
                setRecommendations(recRes.data.data || []);
            }
        } catch (error) {
            console.log('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    // ============================================================
    // FETCH LATEST ATTEMPT DETAIL
    // ============================================================
    const fetchLatestAttemptDetail = async (attemptId) => {
        try {
            const response = await progressAPI.getAttemptDetail(attemptId);
            if (response.data.success) {
                setLatestAttemptDetail(response.data.data);

                // Compute topic performance from latest attempt only
                const responses = response.data.data.responses || [];
                if (responses.length > 0) {
                    const conceptMap = {};
                    responses.forEach(r => {
                        const concept = r.concept || 'General';
                        if (!conceptMap[concept]) {
                            conceptMap[concept] = { correct: 0, total: 0 };
                        }
                        conceptMap[concept].total++;
                        if (r.isCorrect) {
                            conceptMap[concept].correct++;
                        }
                    });

                    const topics = Object.keys(conceptMap).map(concept => ({
                        concept,
                        accuracy: Math.round((conceptMap[concept].correct / conceptMap[concept].total) * 100),
                        correct: conceptMap[concept].correct,
                        total: conceptMap[concept].total
                    }));

                    setLatestTopics(topics);
                }
            }
        } catch (error) {
            console.log('Error fetching latest attempt detail:', error);
        }
    };

    // ============================================================
    // GENERATE RECOMMENDATIONS FROM LATEST QUIZ
    // ============================================================
    const generateRecommendations = async () => {
        if (!hasAttempts) {
            toast.error('Please take at least one quiz first');
            return;
        }

        setGenerating(true);
        try {
            // Send latest quiz performance to backend for recommendation generation
            const weakTopics = latestTopics.filter(t => t.accuracy < 60);
            const strongTopics = latestTopics.filter(t => t.accuracy >= 70);

            const response = await recommendationAPI.generate({
                latestTopics: latestTopics,
                weakTopics: weakTopics,
                strongTopics: strongTopics,
                lastQuizScore: stats?.attempts?.[0]?.score || 0
            });

            if (response.data.success) {
                setRecommendations(response.data.data || []);
                toast.success('Recommendations generated based on your last quiz! 🎉');
            }
        } catch (error) {
            console.log('Error generating recommendations:', error);
            // Fallback: generate client-side recommendations
            generateClientSideRecommendations();
        } finally {
            setGenerating(false);
        }
    };

    // ============================================================
    // FALLBACK: Client-side recommendation generation
    // ============================================================
    const generateClientSideRecommendations = () => {
        const weakTopics = latestTopics.filter(t => t.accuracy < 60);
        const generated = weakTopics.map((topic, i) => {
            let resources = [];
            let priority = 'medium';

            if (topic.accuracy < 30) {
                priority = 'high';
                resources = [
                    { title: `${topic.concept} - Complete Beginner Guide`, type: 'Article' },
                    { title: `${topic.concept} Video Tutorial`, type: 'Video' },
                    { title: `Practice ${topic.concept} Basics`, type: 'Practice' },
                ];
            } else if (topic.accuracy < 50) {
                priority = 'medium';
                resources = [
                    { title: `${topic.concept} - Deep Dive`, type: 'Article' },
                    { title: `${topic.concept} Examples`, type: 'Video' },
                ];
            } else {
                priority = 'low';
                resources = [
                    { title: `Advanced ${topic.concept}`, type: 'Article' },
                ];
            }

            return {
                concept: topic.concept,
                accuracy: topic.accuracy,
                priority,
                title: `Improve your ${topic.concept} skills`,
                description: `Your accuracy in ${topic.concept} is ${topic.accuracy}%. Focus on these curated resources to strengthen this topic.`,
                resources
            };
        });

        setRecommendations(generated);
        toast.success('Recommendations generated based on your last quiz!');
    };

    // ============================================================
    // FALLBACK: Client-side recommendation generation
    // ============================================================
    const getWeakTopics = () => {
        if (!hasAttempts) return [];
        // Use latest quiz topics if available, else fallback to overall
        const source = latestTopics.length > 0 ? latestTopics : (stats?.topicPerformance || []);
        return source
            .filter(t => t.accuracy < 60)
            .sort((a, b) => a.accuracy - b.accuracy);
    };

    const getStrongTopics = () => {
        if (!hasAttempts) return [];
        const source = latestTopics.length > 0 ? latestTopics : (stats?.topicPerformance || []);
        return source
            .filter(t => t.accuracy >= 70)
            .sort((a, b) => b.accuracy - a.accuracy);
    };

    const weakTopics = getWeakTopics();
    const strongTopics = getStrongTopics();

    // Auto-redirect if no attempts
    useEffect(() => {
        if (!loading && !hasAttempts && stats?.totalQuizzes === 0) {
            navigate('/quiz');
        }
    }, [loading, hasAttempts, stats, navigate]);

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

    // If no attempts, show message
    if (!hasAttempts && stats?.totalQuizzes === 0) {
        return (
            <div style={{ minHeight: '100vh', background: colors.bg }}>
                <Navbar />
                <div style={{ maxWidth: '700px', margin: '0 auto', padding: '60px 24px', textAlign: 'center' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '24px',
                            padding: '48px 32px',
                            border: `1px solid ${colors.border}`,
                        }}
                    >
                        <FiBookOpen size={64} color={colors.textMuted} style={{ marginBottom: '16px', opacity: 0.3 }} />
                        <h2 style={{ fontSize: '24px', fontWeight: 800, color: colors.text, marginBottom: '8px' }}>
                            No Quiz Data Available
                        </h2>
                        <p style={{ fontSize: '16px', color: colors.textSecondary, marginBottom: '24px' }}>
                            Take your first quiz to get personalized recommendations.
                        </p>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/quiz')}
                            style={{
                                padding: '14px 36px',
                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '16px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                            }}
                        >
                            <FiZap size={18} style={{ display: 'inline', marginRight: '8px' }} />
                            Start Your First Quiz
                        </motion.button>
                    </motion.div>
                </div>
            </div>
        );
    }

    const lastAttempt = stats?.attempts?.[0];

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
                            background: 'linear-gradient(135deg, #7C3AED, #EC4899)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(124,58,237,0.3)',
                        }}>
                            <FiBookOpen size={22} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '26px', fontWeight: 800, color: colors.text, letterSpacing: '-0.5px' }}>
                                Recommendations
                            </h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                                AI-powered suggestions based on your last quiz
                            </p>
                        </div>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={generateRecommendations}
                        disabled={generating}
                        style={{
                            padding: '10px 24px',
                            background: 'linear-gradient(135deg, #7C3AED, #EC4899)',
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
                            opacity: generating ? 0.6 : 1,
                            transition: 'all 0.3s ease',
                            boxShadow: '0 4px 15px rgba(124,58,237,0.25)',
                        }}
                    >
                        {generating ? (
                            <><FiRefreshCw size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> Generating...</>
                        ) : (
                            <><FiZap size={16} /> Generate from Last Quiz</>
                        )}
                    </motion.button>
                </motion.div>

                <style>{`
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                `}</style>

                {/* ========== LAST QUIZ SUMMARY ========== */}
                {lastAttempt && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                        style={{
                            background: `linear-gradient(135deg, ${isDark ? 'rgba(37,99,235,0.1)' : '#EFF6FF'}, ${colors.surface})`,
                            borderRadius: '18px',
                            padding: '20px 24px',
                            border: `1px solid ${colors.border}`,
                            marginBottom: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '16px',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '12px',
                                background: badgeConfig[lastAttempt.badgeEarned]?.bg || '#ECFDF5',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '22px', flexShrink: 0,
                            }}>
                                {badgeConfig[lastAttempt.badgeEarned]?.icon || '🌱'}
                            </div>
                            <div>
                                <p style={{ fontSize: '11px', color: colors.textMuted, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Last Quiz Performance
                                </p>
                                <p style={{ fontSize: '16px', fontWeight: 700, color: colors.text }}>
                                    Score: {lastAttempt.score}% • {lastAttempt.correctAnswers}/{lastAttempt.totalQuestions} correct
                                </p>
                                <p style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '2px' }}>
                                    <FiClock size={11} style={{ display: 'inline', marginRight: '4px' }} />
                                    {new Date(lastAttempt.completedAt).toLocaleDateString('en-US', {
                                        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                    })}
                                </p>
                            </div>
                        </div>
                        <div style={{
                            padding: '10px 18px',
                            borderRadius: '12px',
                            background: colors.surface,
                            border: `1px solid ${colors.border}`,
                        }}>
                            <p style={{ fontSize: '10px', color: colors.textMuted }}>Topics Evaluated</p>
                            <p style={{ fontSize: '18px', fontWeight: 700, color: colors.text }}>{latestTopics.length}</p>
                        </div>
                    </motion.div>
                )}

                {/* ========== WEAK TOPICS FROM LATEST QUIZ ========== */}
                {weakTopics.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '18px',
                            padding: '20px 22px',
                            border: `1px solid ${colors.border}`,
                            marginBottom: '24px',
                        }}
                    >
                        <h3 style={{
                            fontSize: '15px',
                            fontWeight: 700,
                            color: colors.text,
                            marginBottom: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}>
                            <FiAlertCircle size={18} color={colors.rose} />
                            Topics Needing Improvement (from last quiz)
                            <span style={{
                                fontSize: '11px',
                                fontWeight: 400,
                                color: colors.textMuted,
                                marginLeft: 'auto',
                            }}>
                                {weakTopics.length} topics
                            </span>
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {weakTopics.map((topic, i) => {
                                const color = topic.accuracy < 30 ? '#EF4444' : topic.accuracy < 50 ? '#D97706' : '#EC4899';
                                return (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        style={{
                                            padding: '12px 16px',
                                            borderRadius: '12px',
                                            background: isDark ? 'rgba(239,68,68,0.05)' : '#FEF2F2',
                                            border: `1px solid ${color}30`,
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                                            <div>
                                                <span style={{ fontSize: '14px', fontWeight: 600, color: colors.text, textTransform: 'capitalize' }}>
                                                    {topic.concept}
                                                </span>
                                                <span style={{ fontSize: '11px', color: colors.textMuted, marginLeft: '10px' }}>
                                                    {topic.correct}/{topic.total} correct
                                                </span>
                                            </div>
                                            <span style={{ fontSize: '15px', fontWeight: 700, color }}>
                                                {topic.accuracy}%
                                            </span>
                                        </div>
                                        <div style={{
                                            width: '100%',
                                            height: '4px',
                                            background: colors.border,
                                            borderRadius: '3px',
                                            overflow: 'hidden',
                                            marginTop: '8px',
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
                    </motion.div>
                )}

                {/* ========== STRONG TOPICS FROM LATEST QUIZ ========== */}
                {strongTopics.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '18px',
                            padding: '20px 22px',
                            border: `1px solid ${colors.border}`,
                            marginBottom: '24px',
                        }}
                    >
                        <h3 style={{
                            fontSize: '15px',
                            fontWeight: 700,
                            color: colors.text,
                            marginBottom: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}>
                            <FiCheckCircle size={18} color={colors.emerald} />
                            Your Strong Areas (from last quiz)
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {strongTopics.map((topic, i) => (
                                <div
                                    key={i}
                                    style={{
                                        padding: '6px 14px',
                                        borderRadius: '20px',
                                        background: isDark ? 'rgba(5,150,105,0.15)' : '#ECFDF5',
                                        border: '1px solid rgba(5,150,105,0.2)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                    }}
                                >
                                    <span style={{ color: colors.emerald }}>✅</span>
                                    <span style={{ fontSize: '12px', fontWeight: 500, color: colors.text, textTransform: 'capitalize' }}>
                                        {topic.concept}
                                    </span>
                                    <span style={{ fontSize: '11px', fontWeight: 600, color: colors.emerald }}>
                                        {topic.accuracy}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* ========== RECOMMENDATIONS LIST ========== */}
                {recommendations.length > 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px',
                            marginBottom: '24px',
                        }}
                    >
                        <h3 style={{
                            fontSize: '15px',
                            fontWeight: 700,
                            color: colors.text,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginBottom: '4px',
                        }}>
                            <FiCpu size={18} color={colors.purple} />
                            AI-Powered Recommendations
                        </h3>
                        {recommendations.map((rec, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.08 }}
                                whileHover={{ y: -2, boxShadow: `0 4px 20px ${colors.primary}15` }}
                                style={{
                                    background: colors.surface,
                                    borderRadius: '16px',
                                    padding: '18px 20px',
                                    border: `1px solid ${colors.border}`,
                                    transition: 'all 0.3s ease',
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                                            <span style={{
                                                padding: '2px 10px',
                                                borderRadius: '8px',
                                                fontSize: '9px',
                                                fontWeight: 600,
                                                background: rec.priority === 'high' ? '#EF444420' : rec.priority === 'medium' ? '#D9770620' : '#05966920',
                                                color: rec.priority === 'high' ? '#EF4444' : rec.priority === 'medium' ? '#D97706' : '#059669',
                                                textTransform: 'uppercase',
                                            }}>
                                                {rec.priority || 'Medium'} Priority
                                            </span>
                                            <span style={{
                                                padding: '2px 10px',
                                                borderRadius: '8px',
                                                fontSize: '9px',
                                                fontWeight: 600,
                                                background: `${colors.primary}15`,
                                                color: colors.primary,
                                                textTransform: 'capitalize',
                                            }}>
                                                {rec.concept || 'General'}
                                            </span>
                                            {rec.accuracy !== undefined && (
                                                <span style={{
                                                    padding: '2px 10px',
                                                    borderRadius: '8px',
                                                    fontSize: '9px',
                                                    fontWeight: 600,
                                                    background: `${colors.rose}15`,
                                                    color: colors.rose,
                                                }}>
                                                    {rec.accuracy}% Accuracy
                                                </span>
                                            )}
                                        </div>
                                        <p style={{ fontSize: '14px', fontWeight: 600, color: colors.text, marginBottom: '4px' }}>
                                            {rec.title || 'Recommended resource'}
                                        </p>
                                        <p style={{ fontSize: '13px', color: colors.textSecondary, lineHeight: 1.5 }}>
                                            {rec.description || 'Suggested learning resource based on your last quiz performance'}
                                        </p>
                                        
                                        {/* Show suggested resources if available */}
                                        {rec.resources && rec.resources.length > 0 && (
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                                                {rec.resources.map((resource, idx) => (
                                                    <span
                                                        key={idx}
                                                        style={{
                                                            padding: '4px 10px',
                                                            borderRadius: '8px',
                                                            background: colors.surfaceAlt,
                                                            border: `1px solid ${colors.border}`,
                                                            fontSize: '11px',
                                                            color: colors.textSecondary,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '4px',
                                                        }}
                                                    >
                                                        <FiBookOpen size={11} />
                                                        {resource.title}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => {
                                                if (rec.url) {
                                                    window.open(rec.url, '_blank');
                                                } else {
                                                    navigate('/quiz');
                                                }
                                            }}
                                            style={{
                                                padding: '8px 16px',
                                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                                color: '#FFFFFF',
                                                border: 'none',
                                                borderRadius: '8px',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                fontFamily: "'Inter', sans-serif",
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                transition: 'all 0.3s ease',
                                                boxShadow: '0 4px 12px rgba(37,99,235,0.2)',
                                            }}
                                        >
                                            <FiExternalLink size={12} /> Practice
                                        </motion.button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        style={{
                            textAlign: 'center',
                            padding: '60px 20px',
                            background: colors.surface,
                            borderRadius: '20px',
                            border: `1px solid ${colors.border}`,
                        }}
                    >
                        <FiBookOpen size={60} color={colors.textMuted} style={{ marginBottom: '16px', opacity: 0.3 }} />
                        <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.text, marginBottom: '8px' }}>
                            No Recommendations Yet
                        </h3>
                        <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '20px' }}>
                            Generate recommendations based on your last quiz performance.
                        </p>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={generateRecommendations}
                            style={{
                                padding: '12px 32px',
                                background: 'linear-gradient(135deg, #7C3AED, #EC4899)',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '14px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                boxShadow: '0 4px 15px rgba(124,58,237,0.25)',
                            }}
                        >
                            <FiZap size={16} style={{ display: 'inline', marginRight: '6px' }} />
                            Generate from Last Quiz
                        </motion.button>
                    </motion.div>
                )}

            </div>
        </div>
    );
};

export default Recommendations;