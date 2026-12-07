import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    FiCpu, FiCode, FiBookOpen, FiPlayCircle, FiCompass,
    FiTarget, FiZap, FiTrendingUp, FiClock
} from 'react-icons/fi';
import Navbar from '../components/Navbar';
import CodeSandbox from '../components/CodeSandbox';
import MCQExplanationPanel from '../components/MCQExplanationPanel';
import { useTheme } from '../context/ThemeContext';
import { progressAPI, explanationAPI, recommendationAPI } from '../services/api';
import { toast } from 'react-toastify';

const SANDBOX_EXAMPLES = [
    {
        label: 'Hello World',
        code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, ITS!" << endl;\n    return 0;\n}\n`,
    },
    {
        label: 'Loops',
        code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int i = 1; i <= 5; i++) {\n        cout << "Count: " << i << endl;\n    }\n    return 0;\n}\n`,
    },
    {
        label: 'Vectors',
        code: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {10, 20, 30, 40};\n    int sum = 0;\n    for (int n : nums) sum += n;\n    cout << "Sum: " << sum << endl;\n    return 0;\n}\n`,
    },
    {
        label: 'Pointers',
        code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int x = 42;\n    int *p = &x;\n    cout << "x = " << x << endl;\n    cout << "*p = " << *p << endl;\n    return 0;\n}\n`,
    },
    {
        label: 'Functions',
        code: `#include <iostream>\nusing namespace std;\n\nint square(int n) {\n    return n * n;\n}\n\nint main() {\n    cout << "Square of 5: " << square(5) << endl;\n    return 0;\n}\n`,
    },
];

const buildSandboxStarter = (questionText = '') => {
    const text = (questionText || '').toLowerCase();

    if (text.includes('loop') || text.includes('for') || text.includes('while')) {
        return `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Practice question: loop-based exercise\n    for (int i = 1; i <= 5; i++) {\n        cout << i << " ";\n    }\n    cout << endl;\n    return 0;\n}\n`;
    }

    if (text.includes('vector') || text.includes('array')) {
        return `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> values = {1, 2, 3, 4, 5};\n    int total = 0;\n    for (int v : values) total += v;\n    cout << total << endl;\n    return 0;\n}\n`;
    }

    if (text.includes('pointer') || text.includes('memory')) {
        return `#include <iostream>\nusing namespace std;\n\nint main() {\n    int value = 42;\n    int *ptr = &value;\n    cout << *ptr << endl;\n    return 0;\n}\n`;
    }

    if (text.includes('function')) {
        return `#include <iostream>\nusing namespace std;\n\nint add(int a, int b) {\n    return a + b;\n}\n\nint main() {\n    cout << add(7, 3) << endl;\n    return 0;\n}\n`;
    }

    const exercisePrompt = (questionText || 'the selected C++ concept')
        .replace(/[\r\n]+/g, ' ')
        .replace(/\*\//g, '* /');
    return `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Exercise: Write a short C++ program that demonstrates ${exercisePrompt}.\n    // Add your code below.\n\n    return 0;\n}\n`;
};

const LearnPractice = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const navigate = useNavigate();
    const [recommendations, setRecommendations] = useState([]);
    const [smartResources, setSmartResources] = useState([]);
    const [resourceError, setResourceError] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('explanations');
    const [latestAttempt, setLatestAttempt] = useState(null);
    const [attemptLoading, setAttemptLoading] = useState(true);
    const [explanations, setExplanations] = useState({});
    const [generatingFor, setGeneratingFor] = useState(null);
    const [sandboxSeed, setSandboxSeed] = useState(null);
    const [sandboxKey, setSandboxKey] = useState(0);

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
        emerald: '#059669',
    };

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const response = await progressAPI.getProgress();
                if (!response.data.success) throw new Error('Progress request was unsuccessful');

                const progress = response.data.data;
                const weakTopics = (progress.topicPerformance || [])
                    .filter((topic) => topic.accuracy < 70)
                    .sort((a, b) => a.accuracy - b.accuracy)
                    .slice(0, 4);
                setRecommendations(weakTopics);

                if (!progress.attempts?.length) {
                    setSmartResources([]);
                    setResourceError('');
                    return;
                }

                try {
                    const resourceResponse = await recommendationAPI.generate();
                    if (!resourceResponse.data.success) {
                        throw new Error('Resource recommendation request was unsuccessful');
                    }
                    setSmartResources(resourceResponse.data.data || []);
                    setResourceError('');
                } catch (error) {
                    console.error('Error loading smart resources:', error);
                    setSmartResources([]);
                    setResourceError('Unable to load smart resources right now.');
                }
            } catch (error) {
                console.error('Error loading topic recommendations:', error);
                toast.error('Unable to load topic recommendations.');
                setResourceError('Unable to load smart resources right now.');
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

    const handleTryInSandbox = (questionText) => {
        const starter = buildSandboxStarter(questionText || '');
        setSandboxSeed({
            label: 'Related practice',
            code: starter,
        });
        setSandboxKey((prev) => prev + 1);
        setActiveTab('sandbox');
        toast.info('Opened a sandbox starter for this practice question.');
    };

    const pageFeatures = [
        {
            icon: <FiCode size={24} />,
            title: 'C++ Playground',
            desc: 'Write, compile, and run C++ code directly in your browser. No setup required.',
            color: colors.teal,
        },
        {
            icon: <FiPlayCircle size={24} />,
            title: 'Targeted Practice',
            desc: 'Focus on the concepts where you need the most improvement.',
            color: colors.gold,
        },
    ];

    const responses = latestAttempt?.responses || [];
    const correctCount = latestAttempt?.correctAnswers || 0;
    const totalCount = latestAttempt?.totalQuestions || 0;
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    const formatDate = (value) => {
        if (!value) return 'N/A';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return 'N/A';
        return date.toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <div style={{ minHeight: '100vh', background: colors.bg, transition: 'background 0.4s ease' }}>
            <Navbar />

            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px 64px' }}>
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                    <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        gap: '18px', marginBottom: '18px', padding: '20px 22px',
                        background: `linear-gradient(135deg, ${colors.purple}18, ${colors.rose}12, ${colors.surface})`,
                        border: `1px solid ${colors.border}`,
                        borderRadius: '20px',
                        boxShadow: isDark ? '0 14px 34px rgba(124, 58, 237, 0.12)' : '0 14px 34px rgba(59, 130, 246, 0.08)',
                        flexWrap: 'wrap',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div style={{
                                width: '56px', height: '56px', borderRadius: '18px',
                                background: `linear-gradient(135deg, ${colors.purple}, ${colors.rose})`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#FFFFFF', boxShadow: '0 12px 22px rgba(124, 58, 237, 0.22)',
                            }}>
                                <FiCompass size={27} />
                            </div>
                            <div>
                                <h1 style={{ fontSize: '36px', fontWeight: 900, color: colors.text, lineHeight: 1.1, letterSpacing: '-0.5px', margin: 0 }}>
                                    Learn &amp; Practice
                                </h1>
                                <p style={{ fontSize: '14px', color: colors.textSecondary, marginTop: '6px', marginBottom: 0 }}>
                                    Your central hub for learning C++ and practicing your coding skills.
                                </p>
                            </div>
                        </div>

                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                            padding: '8px 14px', borderRadius: '999px',
                            background: `${colors.teal}15`, border: `1px solid ${colors.teal}40`,
                            color: colors.teal, fontWeight: 800, fontSize: '12px',
                        }}>
                            <FiTarget size={14} />
                            Learning guidance from your quiz results
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    style={{
                        background: colors.surfaceAlt,
                        borderRadius: '20px',
                        padding: '28px 24px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '24px',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                        <div style={{
                            width: '38px', height: '38px', borderRadius: '10px',
                            background: `${colors.purple}18`, color: colors.purple,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <FiBookOpen size={18} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '18px', fontWeight: 800, color: colors.text }}>
                                Smart Resources
                            </h2>
                            <p style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '2px' }}>
                                Articles, videos, and interactive practice selected for topics you struggled with on your latest quiz.
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <p style={{ color: colors.textSecondary, fontSize: '13px', textAlign: 'center', padding: '20px' }}>
                            Finding resources for your recent quiz...
                        </p>
                    ) : resourceError ? (
                        <p role="alert" style={{ color: colors.rose, fontSize: '13px', textAlign: 'center', padding: '20px' }}>
                            {resourceError}
                        </p>
                    ) : smartResources.length > 0 ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                            gap: '14px',
                        }}>
                            {smartResources.map((recommendation) => (
                                <div
                                    key={recommendation._id || recommendation.concept}
                                    style={{
                                        background: colors.surface,
                                        borderRadius: '14px',
                                        padding: '18px',
                                        border: `1px solid ${colors.border}`,
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
                                        <h3 style={{ fontSize: '15px', fontWeight: 800, color: colors.text, textTransform: 'capitalize' }}>
                                            {recommendation.concept}
                                        </h3>
                                        <span style={{
                                            fontSize: '11px',
                                            fontWeight: 700,
                                            color: recommendation.accuracy < 30 ? colors.rose : colors.gold,
                                            whiteSpace: 'nowrap',
                                        }}>
                                            {recommendation.accuracy}% accuracy
                                        </span>
                                    </div>
                                    <p style={{ fontSize: '12px', color: colors.textSecondary, lineHeight: 1.5, margin: '8px 0 14px' }}>
                                        {recommendation.description}
                                    </p>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {(recommendation.resources || []).map((resource) => {
                                            const resourceIcon = resource.type === 'Video'
                                                ? <FiPlayCircle size={13} />
                                                : resource.type === 'Practice'
                                                    ? <FiCode size={13} />
                                                    : <FiBookOpen size={13} />;
                                            const linkStyle = {
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                padding: '8px 10px',
                                                borderRadius: '8px',
                                                border: `1px solid ${colors.border}`,
                                                background: colors.surfaceAlt,
                                                color: colors.text,
                                                fontSize: '11px',
                                                fontWeight: 700,
                                                textDecoration: 'none',
                                                cursor: 'pointer',
                                            };

                                            return resource.type === 'Practice' ? (
                                                <button
                                                    key={`${recommendation.concept}-${resource.type}`}
                                                    type="button"
                                                    onClick={() => handleTryInSandbox(recommendation.concept)}
                                                    style={linkStyle}
                                                >
                                                    {resourceIcon} {resource.title}
                                                </button>
                                            ) : (
                                                <a
                                                    key={`${recommendation.concept}-${resource.type}`}
                                                    href={resource.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={linkStyle}
                                                >
                                                    {resourceIcon} {resource.title}
                                                </a>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: colors.textSecondary, fontSize: '13px', textAlign: 'center', padding: '20px' }}>
                            No weak topics were found in your latest quiz. Keep practicing to personalize these resources.
                        </p>
                    )}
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
                            whileHover={{ y: -4 }}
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
                    background: colors.surfaceAlt, padding: '6px', borderRadius: '16px',
                    border: `1px solid ${colors.border}`, width: 'fit-content',
                    boxShadow: isDark ? '0 10px 24px rgba(15, 23, 42, 0.18)' : '0 10px 24px rgba(148, 163, 184, 0.18)',
                }}>
                    {[
                        { id: 'explanations', label: 'Quiz Explanations', icon: <FiCpu size={14} /> },
                        { id: 'sandbox', label: 'C++ Sandbox', icon: <FiCode size={14} /> },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: '10px 20px', borderRadius: '12px', border: 'none',
                                background: activeTab === tab.id
                                    ? `linear-gradient(135deg, ${colors.purple}, ${colors.rose})`
                                    : 'transparent',
                                color: activeTab === tab.id ? '#FFFFFF' : colors.textSecondary,
                                fontSize: '13px', fontWeight: 800, cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                display: 'flex', alignItems: 'center', gap: '7px',
                                transition: 'all 0.25s ease',
                                boxShadow: activeTab === tab.id ? '0 10px 18px rgba(124, 58, 237, 0.22)' : 'none',
                            }}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {activeTab === 'explanations' ? (
                        <motion.div
                            key="explanations"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{ duration: 0.25 }}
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
                                    <motion.div
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 }}
                                        style={{
                                            background: `linear-gradient(135deg, ${colors.purple}08, ${colors.rose}06, ${colors.surface})`,
                                            borderRadius: '18px',
                                            padding: '22px 24px',
                                            border: `1px solid ${colors.border}`,
                                            marginBottom: '22px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            flexWrap: 'wrap',
                                            gap: '18px',
                                        }}
                                    >
                                        <div>
                                            <p style={{
                                                fontSize: '10.5px', fontWeight: 800, color: colors.textMuted,
                                                marginBottom: '6px', letterSpacing: '1px',
                                            }}>
                                                LAST QUIZ ATTEMPT
                                            </p>
                                            <p style={{ fontSize: '14px', fontWeight: 700, color: colors.text, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <FiClock size={13} color={colors.textSecondary} />
                                                {formatDate(latestAttempt.completedAt || latestAttempt.createdAt)}
                                            </p>
                                        </div>

                                        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                                            <motion.div
                                                initial={{ scale: 0.8, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                transition={{ delay: 0.25, type: 'spring', stiffness: 200 }}
                                                style={{ textAlign: 'center' }}
                                            >
                                                <p style={{ fontSize: '26px', fontWeight: 900, color: colors.emerald, lineHeight: 1 }}>
                                                    {correctCount}/{totalCount}
                                                </p>
                                                <p style={{ fontSize: '10.5px', color: colors.textMuted, marginTop: '4px', fontWeight: 700, letterSpacing: '0.5px' }}>
                                                    CORRECT
                                                </p>
                                            </motion.div>
                                            <motion.div
                                                initial={{ scale: 0.8, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                transition={{ delay: 0.35, type: 'spring', stiffness: 200 }}
                                                style={{ textAlign: 'center' }}
                                            >
                                                <p style={{ fontSize: '26px', fontWeight: 900, color: colors.blue, lineHeight: 1 }}>
                                                    {accuracy}%
                                                </p>
                                                <p style={{ fontSize: '10.5px', color: colors.textMuted, marginTop: '4px', fontWeight: 700, letterSpacing: '0.5px' }}>
                                                    ACCURACY
                                                </p>
                                            </motion.div>
                                        </div>
                                    </motion.div>

                                    <h3 style={{
                                        fontSize: '15px', fontWeight: 700, color: colors.text,
                                        marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px',
                                    }}>
                                        <FiCpu size={16} color={colors.purple} />
                                        MCQ-wise AI Explanations
                                        <span style={{
                                            fontSize: '11px', fontWeight: 700,
                                            color: colors.purple, background: `${colors.purple}15`,
                                            padding: '2px 9px', borderRadius: '8px',
                                        }}>
                                            {responses.length}
                                        </span>
                                    </h3>

                                    {responses.length === 0 ? (
                                        <div style={{
                                            padding: '30px', borderRadius: '14px', background: colors.surface,
                                            border: `1px dashed ${colors.border}`, textAlign: 'center',
                                            color: colors.textSecondary, fontSize: '13px',
                                        }}>
                                            No question-level data available for this attempt.
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            {responses.map((response, idx) => {
                                                const qid = response.questionId || response._id || `${idx}`;
                                                return (
                                                    <MCQExplanationPanel
                                                        key={qid}
                                                        response={response}
                                                        index={idx}
                                                        explanation={explanations[qid] || null}
                                                        onGenerate={() => handleGenerateExplanation(response)}
                                                        isLoading={generatingFor === qid}
                                                        onTryInSandbox={handleTryInSandbox}
                                                    />
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="sandbox"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{ duration: 0.25 }}
                            style={{ marginBottom: '32px' }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                                <FiCode color={colors.teal} size={18} />
                                <h2 style={{ fontSize: '22px', fontWeight: 800, color: colors.text }}>
                                    Practice Sandbox
                                </h2>
                                <span style={{
                                    fontSize: '11px', fontWeight: 700, padding: '3px 10px',
                                    borderRadius: '10px', background: `${colors.teal}18`, color: colors.teal,
                                }}>
                                    Live C++ Execution
                                </span>
                            </div>
                            <CodeSandbox
                                key={`sandbox-${sandboxKey}`}
                                title="C++ Practice Sandbox"
                                initialCode={sandboxSeed?.code || `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Start coding!" << endl;\n    return 0;\n}\n`}
                                examples={SANDBOX_EXAMPLES}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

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

export default LearnPractice;
