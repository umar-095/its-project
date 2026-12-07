import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    FiCpu, FiCode, FiBookOpen, FiPlayCircle, FiCompass,
    FiTarget, FiZap, FiTrendingUp
} from 'react-icons/fi';
import Navbar from '../components/Navbar';
import CodeSandbox from '../components/CodeSandbox';
import MCQExplanationPanel from '../components/MCQExplanationPanel';
import { useTheme } from '../context/ThemeContext';
import { progressAPI, explanationAPI } from '../services/api';
import { toast } from 'react-toastify';

const LearnPractice = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const navigate = useNavigate();
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('explanations');
    const [latestAttempt, setLatestAttempt] = useState(null);
    const [attemptLoading, setAttemptLoading] = useState(true);
    const [explanations, setExplanations] = useState({});
    const [generatingFor, setGeneratingFor] = useState(null);

    const colors = {
        bg: isDark ? '#0A0F1E' : '#FFFFFF',
        surface: isDark ? '#141E33' : '#F8FAFC',
        surfaceAlt: isDark ? '#0D1525' : '#F1F5F9',
        border: isDark ? '#1E2D45' : '#E2E8F0',
        text: isDark ? '#E8EDF5' : '#1E293B',
        textSecondary: isDark ? '#8B9DC3' : '#64748B',
        textMuted: isDark ? '#5A6E8E' : '#94A3B8',
        teal: '#0D9488',
        blue: '#2563EB',
        gold: '#D97706',
        purple: '#7C3AED',
        rose: '#EC4899',
    };

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const response = await progressAPI.getProgress();
                if (response.data.success && response.data.data.topicPerformance) {
                    const topics = response.data.data.topicPerformance;
                    const weakTopics = topics
                        .filter((t) => t.accuracy < 70)
                        .sort((a, b) => a.accuracy - b.accuracy)
                        .slice(0, 4);
                    setRecommendations(weakTopics);
                }
            } catch (error) {
                console.log('Using default recommendations');
                toast.info('Using default recommendations');
            } finally {
                setLoading(false);
            }
        };

        const fetchLatestAttempt = async () => {
            try {
                const response = await progressAPI.getProgress();
                const attempts = response.data?.data?.attempts || [];
                const latest = attempts[0];

                if (!latest) {
                    setLatestAttempt(null);
                    return;
                }

                const detailResponse = await progressAPI.getAttemptDetail(latest.attemptId || latest._id);
                const attempt = detailResponse.data?.data || null;
                setLatestAttempt(attempt);

                if (attempt && Array.isArray(attempt.responses)) {
                    const existing = await explanationAPI.getForAttempt(attempt.attemptId || attempt._id);
                    const data = existing.data?.data || [];
                    const nextMap = {};
                    data.forEach((item) => {
                        const key = String(item.questionId || item.questionText || item._id || Math.random());
                        nextMap[key] = item;
                    });
                    setExplanations(nextMap);
                }
            } catch (error) {
                console.log('No latest attempt available yet', error.message);
                setLatestAttempt(null);
            } finally {
                setAttemptLoading(false);
            }
        };

        fetchRecommendations();
        fetchLatestAttempt();
    }, []);

    const handleGenerateExplanation = async (response) => {
        if (!latestAttempt) return;

        const attemptId = latestAttempt.attemptId || latestAttempt._id;
        const questionId = response.questionId || response._id || response.questionText;

        if (!questionId) {
            toast.error('Question ID missing. Cannot generate explanation.');
            return;
        }

        setGeneratingFor(String(questionId));

        try {
            const result = await explanationAPI.generateForAttempt(attemptId, questionId);
            if (result.data?.success) {
                setExplanations((prev) => ({
                    ...prev,
                    [String(questionId)]: result.data.data,
                }));
                toast.success(result.data.cached ? 'Loaded from cache!' : 'Explanation generated!');
            } else {
                toast.error(result.data?.message || 'Failed to generate explanation');
            }
        } catch (error) {
            console.error('Explanation generation failed:', error);
            toast.error(error.response?.data?.message || 'AI is busy. Please try again.');
        } finally {
            setGeneratingFor(null);
        }
    };

    const pageFeatures = [
        {
            icon: <FiCode size={24} />,
            title: 'C++ Playground',
            desc: 'Write, compile, and run C++ code directly in your browser. No setup required.',
            color: colors.teal,
        },
        {
            icon: <FiBookOpen size={24} />,
            title: 'Smart Resources',
            desc: 'Articles, videos, and exercises based on your weak topics.',
            color: colors.blue,
        },
        {
            icon: <FiPlayCircle size={24} />,
            title: 'Targeted Practice',
            desc: 'Focus on the concepts where you need the most improvement.',
            color: colors.gold,
        },
    ];

    return (
        <div style={{ minHeight: '100vh', background: colors.bg, transition: 'background 0.4s ease' }}>
            <Navbar />

            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px 64px' }}>
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
                        <div style={{
                            width: '52px', height: '52px', borderRadius: '16px',
                            background: `linear-gradient(135deg, ${colors.purple}, ${colors.rose})`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#FFFFFF',
                        }}>
                            <FiCompass size={26} />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '36px', fontWeight: 900, color: colors.text, lineHeight: 1.1, letterSpacing: '-0.5px' }}>
                                Learn &amp; Practice
                            </h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary, marginTop: '4px' }}>
                                Your central hub for learning C++ and practicing your coding skills.
                            </p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                        gap: '16px',
                        marginTop: '32px',
                        marginBottom: '32px',
                    }}
                >
                    {pageFeatures.map((feat, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -4, boxShadow: `0 12px 30px ${feat.color}22` }}
                            style={{
                                background: colors.surface,
                                borderRadius: '18px',
                                padding: '22px',
                                border: `1px solid ${colors.border}`,
                                display: 'flex',
                                gap: '14px',
                                alignItems: 'flex-start',
                                transition: 'all 0.3s ease',
                            }}
                        >
                            <div style={{
                                width: '46px', height: '46px', borderRadius: '12px',
                                background: `${feat.color}18`,
                                color: feat.color,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                                border: `1px solid ${feat.color}30`,
                            }}>
                                {feat.icon}
                            </div>
                            <div>
                                <h4 style={{ fontSize: '15px', fontWeight: 700, color: colors.text, marginBottom: '4px' }}>
                                    {feat.title}
                                </h4>
                                <p style={{ fontSize: '12px', color: colors.textSecondary, lineHeight: 1.5 }}>
                                    {feat.desc}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                <div style={{
                    display: 'flex', gap: '8px', marginTop: '20px', marginBottom: '24px',
                    background: colors.surfaceAlt, padding: '6px', borderRadius: '14px',
                    border: `1px solid ${colors.border}`, width: 'fit-content',
                }}>
                    {[
                        { id: 'explanations', label: 'Quiz Explanations', icon: <FiCpu size={14} /> },
                        { id: 'sandbox', label: 'C++ Sandbox', icon: <FiCode size={14} /> },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: '9px 18px', borderRadius: '10px', border: 'none',
                                background: activeTab === tab.id
                                    ? `linear-gradient(135deg, ${colors.purple}, ${colors.rose})`
                                    : 'transparent',
                                color: activeTab === tab.id ? '#FFFFFF' : colors.textSecondary,
                                fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                display: 'flex', alignItems: 'center', gap: '7px',
                                transition: 'all 0.25s ease',
                            }}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                {activeTab === 'explanations' ? (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        style={{ marginBottom: '32px' }}
                    >
                        {attemptLoading ? (
                            <div style={{ textAlign: 'center', padding: '48px 20px', color: colors.textSecondary }}>
                                Loading your last quiz attempt...
                            </div>
                        ) : !latestAttempt ? (
                            <div style={{
                                background: colors.surfaceAlt, borderRadius: '20px', padding: '48px 24px',
                                textAlign: 'center', border: `1px dashed ${colors.border}`,
                            }}>
                                <FiTrendingUp size={40} color={colors.textMuted} style={{ opacity: 0.4, marginBottom: '14px' }} />
                                <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.text, marginBottom: '8px' }}>
                                    No Quiz Attempts Yet
                                </h3>
                                <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '20px' }}>
                                    Select a question from your latest quiz to generate an AI explanation on demand.
                                </p>
                                <motion.button
                                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                    onClick={() => navigate('/quiz')}
                                    style={{
                                        padding: '12px 26px', background: `linear-gradient(135deg, ${colors.blue}, ${colors.teal})`,
                                        color: '#FFFFFF', border: 'none', borderRadius: '10px',
                                        fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                                        fontFamily: "'Inter', sans-serif",
                                    }}
                                >
                                    Start a Quiz
                                </motion.button>
                            </div>
                        ) : (
                            <div>
                                <div style={{
                                    background: colors.surface, borderRadius: '16px',
                                    padding: '20px 22px', border: `1px solid ${colors.border}`,
                                    marginBottom: '20px', display: 'flex', justifyContent: 'space-between',
                                    alignItems: 'center', flexWrap: 'wrap', gap: '16px',
                                }}>
                                    <div>
                                        <p style={{ fontSize: '12px', color: colors.textMuted, margin: '0 0 6px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                                            Latest Quiz
                                        </p>
                                        <h3 style={{ fontSize: '22px', fontWeight: 800, color: colors.text, margin: 0 }}>
                                            {latestAttempt.score}% Score
                                        </h3>
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                        <span style={{
                                            padding: '7px 10px', borderRadius: '10px', background: `${colors.blue}18`,
                                            color: colors.blue, fontSize: '11px', fontWeight: 700,
                                        }}>
                                            {latestAttempt.correctAnswers || 0}/{latestAttempt.totalQuestions || 0} correct
                                        </span>
                                        <span style={{
                                            padding: '7px 10px', borderRadius: '10px', background: `${colors.purple}18`,
                                            color: colors.purple, fontSize: '11px', fontWeight: 700,
                                        }}>
                                            {latestAttempt.badgeEarned || 'No badge'}
                                        </span>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gap: '16px' }}>
                                    {(latestAttempt.responses || []).map((response, index) => {
                                        const key = String(response.questionId || `${index}-${response.questionText}`);
                                        return (
                                            <MCQExplanationPanel
                                                key={key}
                                                response={response}
                                                explanation={explanations[key]}
                                                isLoading={generatingFor === String(response.questionId || key)}
                                                onGenerate={() => handleGenerateExplanation(response)}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        style={{ marginBottom: '32px' }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                            <FiTerminalIcon color={colors.teal} />
                            <h2 style={{ fontSize: '22px', fontWeight: 800, color: colors.text }}>
                                Practice Sandbox
                            </h2>
                            <span style={{
                                fontSize: '11px', fontWeight: 700, padding: '3px 10px',
                                borderRadius: '10px', background: `${colors.teal}18`, color: colors.teal
                            }}>
                                Live C++ Execution
                            </span>
                        </div>
                        <CodeSandbox title="C++ Practice Sandbox" />
                    </motion.div>
                )}

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    style={{
                        background: colors.surfaceAlt,
                        borderRadius: '20px',
                        padding: '28px 24px',
                        border: `1px solid ${colors.border}`,
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                        <div style={{
                            width: '38px', height: '38px', borderRadius: '10px',
                            background: `${colors.blue}18`, color: colors.blue,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <FiTarget size={18} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '18px', fontWeight: 800, color: colors.text }}>
                                Recommended Practice Areas
                            </h2>
                            <p style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '2px' }}>
                                Based on your recent quiz performance
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <p style={{ color: colors.textSecondary, fontSize: '13px', textAlign: 'center', padding: '20px' }}>
                            Analyzing your progress...
                        </p>
                    ) : recommendations.length > 0 ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                            gap: '12px',
                        }}>
                            {recommendations.map((topic, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ x: 3 }}
                                    style={{
                                        background: colors.surface,
                                        borderRadius: '12px',
                                        padding: '14px 16px',
                                        border: `1px solid ${colors.border}`,
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '12px',
                                    }}
                                >
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '13px', fontWeight: 700, color: colors.text, textTransform: 'capitalize' }}>
                                            {topic.concept}
                                        </p>
                                        <p style={{ fontSize: '11px', color: colors.textMuted, marginTop: '2px' }}>
                                            Accuracy: <span style={{ color: topic.accuracy >= 60 ? colors.teal : colors.rose, fontWeight: 700 }}>{topic.accuracy}%</span>
                                        </p>
                                    </div>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => navigate(`/aitutor?q=${encodeURIComponent(`Please explain "${topic.concept}" in C++ with examples.`)}`)}
                                        style={{
                                            padding: '6px 12px',
                                            background: `linear-gradient(135deg, ${colors.purple}, ${colors.rose})`,
                                            color: '#FFFFFF',
                                            border: 'none',
                                            borderRadius: '8px',
                                            fontSize: '11px',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            fontFamily: "'Inter', sans-serif",
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                        }}
                                    >
                                        <FiZap size={11} /> Learn
                                    </motion.button>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div style={{
                            textAlign: 'center',
                            padding: '30px 20px',
                            background: colors.surface,
                            borderRadius: '14px',
                            border: `1px dashed ${colors.border}`,
                        }}>
                            <FiTrendingUp size={32} color={colors.textMuted} style={{ opacity: 0.4, marginBottom: '10px' }} />
                            <p style={{ fontSize: '13px', color: colors.textSecondary, marginBottom: '14px' }}>
                                Complete a quiz to see recommendations based on its topic results.
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => navigate('/quiz')}
                                style={{
                                    padding: '10px 22px',
                                    background: `linear-gradient(135deg, ${colors.blue}, ${colors.teal})`,
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '10px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                }}
                            >
                                Start a Quiz
                            </motion.button>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

const FiTerminalIcon = ({ color }) => (
    <div style={{
        width: '38px', height: '38px', borderRadius: '10px',
        background: `${color}18`, color: color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
        <FiCode size={18} />
    </div>
);

export default LearnPractice;
