import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiPlay, FiTrendingUp, FiAward, FiTarget,
    FiStar, FiZap, FiCpu, FiArrowRight, FiBarChart2,
    FiActivity, FiHexagon, FiCalendar, FiBookOpen,
    FiHelpCircle, FiChevronDown, FiMail, FiMapPin,
    FiShield, FiLayers, FiMonitor, FiGlobe,
    FiSend, FiMessageSquare
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import MainLogo from '../components/MainLogo';
import HeroEntity from '../components/HeroEntity';
import { progressAPI, feedbackAPI } from '../services/api';
import { toast } from 'react-toastify';

const Dashboard = () => {
    const { user } = useAuth();
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [openFaq, setOpenFaq] = useState(null);
    const [feedbacks, setFeedbacks] = useState([]);
    const [feedbackForm, setFeedbackForm] = useState({ rating: 5, message: '' });
    const [submitting, setSubmitting] = useState(false);

    const isDark = theme === 'dark';

    useEffect(() => {
        fetchData();
        fetchFeedbacks();
    }, []);

    const fetchData = async () => {
        try {
            const response = await progressAPI.getProgress();
            setStats(response.data.data);
        } catch (error) { console.log('Loading...'); }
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
        { icon: <FiArrowRight size={20} />, label: 'Highest Score', value: `${stats?.highestScore || 0}%`, color: '#059669', bg: '#ECFDF5' },
    ];

    const features = [
        { icon: <FiCpu size={28} />, title: 'AI Synthesis Clone™', desc: 'Real‑time personalized explanations', color: '#2563EB' },
        { icon: <FiActivity size={28} />, title: 'Adaptive Quizzes', desc: 'Dynamic difficulty adjustment', color: '#0D9488' },
        { icon: <FiHexagon size={28} />, title: 'Smart Recommendations', desc: 'AI‑curated learning resources', color: '#D97706' },
        { icon: <FiBarChart2 size={28} />, title: 'Progress Analytics', desc: 'Visual performance insights', color: '#7C3AED' },
        { icon: <FiLayers size={28} />, title: 'Learning Paths', desc: 'Structured C++ curriculum', color: '#EC4899' },
        { icon: <FiShield size={28} />, title: 'Secure & Private', desc: 'Encrypted, never shared', color: '#059669' },
    ];

    const howItWorks = [
        { step: '01', icon: <FiPlay size={22} />, title: 'Take Quiz', desc: 'Adaptive C++ questions', color: '#2563EB' },
        { step: '02', icon: <FiCpu size={22} />, title: 'AI Explains', desc: 'Synthesis Clone™ helps', color: '#0D9488' },
        { step: '03', icon: <FiBookOpen size={22} />, title: 'Get Resources', desc: 'Curated for your needs', color: '#D97706' },
        { step: '04', icon: <FiTrendingUp size={22} />, title: 'Track Growth', desc: 'Visual progress analytics', color: '#7C3AED' },
    ];

    const learningPaths = [
        { icon: '🚀', title: 'C++ Fundamentals', topics: ['Variables', 'Data Types', 'Control Flow', 'Functions'], color: '#2563EB' },
        { icon: '⚡', title: 'OOP', topics: ['Classes', 'Inheritance', 'Polymorphism', 'Encapsulation'], color: '#0D9488' },
        { icon: '🔬', title: 'Data Structures', topics: ['Arrays', 'Linked Lists', 'Stacks', 'Queues'], color: '#D97706' },
        { icon: '🧠', title: 'Advanced', topics: ['Pointers', 'Memory', 'Templates', 'STL'], color: '#7C3AED' },
    ];

    const faqs = [
        { q: 'What is ITS?', a: 'ITS is an AI‑powered adaptive learning platform for C++ programming. It personalizes your education through intelligent quizzes, real‑time Synthesis Clone™ explanations, and smart recommendations tailored to your knowledge level.' },
        { q: 'How does Synthesis Clone work?', a: 'Synthesis Clone™ uses machine learning (TensorFlow/PyTorch) to generate explanations based on your badge level, past mistakes, and learning style. It creates personalized definitions, worked examples, and problem‑solving strategies.' },
        { q: 'Is my data secure?', a: 'Absolutely. All data is AES‑256 encrypted via HTTPS/TLS 1.3. Passwords are bcrypt‑hashed. We implement role‑based access control and never share your personal information with third parties.' },
        { q: 'What C++ topics are covered?', a: 'ITS covers C++ fundamentals, OOP, data structures, and advanced concepts like pointers and memory management. The quiz bank has 30 adaptive questions across Beginner, Intermediate, and Advanced levels.' },
        { q: 'How does adaptive difficulty work?', a: 'Our engine analyzes your cumulative score in real‑time. Above 80% moves you to Advanced questions, 50‑79% keeps Intermediate, and below 50% shifts to Beginner. Your final score determines your proficiency badge.' },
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
        neonBlue: '#3B82F6',
        neonTeal: '#14B8A6',
        neonPurple: '#8B5CF6',
        neonGold: '#F59E0B',
        neonPink: '#EC4899',
        footerBg: isDark ? '#0D1525' : '#1E293B',
    };

    return (
        <div style={{ minHeight: '100vh', background: colors.bg, transition: 'background 0.4s ease' }}>
            
            <Navbar />

            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '28px 24px 48px' }}>
                
                {/* HERO SECTION */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, type: 'spring' }}
                    style={{
                        background: colors.heroBg,
                        borderRadius: '32px',
                        padding: '56px 52px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '40px',
                        marginBottom: '32px',
                        position: 'relative',
                        overflow: 'hidden',
                        border: `1px solid ${isDark ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.1)'}`,
                        boxShadow: isDark ? '0 0 60px rgba(59,130,246,0.1)' : '0 20px 60px rgba(37,99,235,0.2)',
                    }}
                >
                    <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '250px', height: '250px', borderRadius: '50%', border: `2px solid ${isDark ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.08)'}`, pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', bottom: '-80px', left: '10%', width: '300px', height: '300px', borderRadius: '50%', border: `2px solid ${isDark ? 'rgba(20,184,166,0.12)' : 'rgba(255,255,255,0.06)'}`, pointerEvents: 'none' }} />

                    <div style={{ flex: 1, minWidth: '300px', position: 'relative', zIndex: 1 }}>
                        <h1 style={{ fontSize: '48px', fontWeight: 900, color: '#FFFFFF', marginBottom: '16px', lineHeight: 1.1, letterSpacing: '-1px' }}>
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
                                <FiMonitor size={20} /> How It Works
                            </motion.button>
                        </div>
                    </div>

                    {/* Hero Entity */}
                    <HeroEntity size={220} />
                </motion.div>

                {/* STATS GRID */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: '16px', marginBottom: '28px',
                    }}
                >
                    {realStats.map((stat, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -4, borderColor: stat.color, boxShadow: `0 8px 25px ${stat.color}20` }}
                            style={{
                                background: colors.surface,
                                borderRadius: '18px', padding: '22px 18px',
                                display: 'flex', alignItems: 'center', gap: '16px',
                                border: `1px solid ${colors.border}`,
                                cursor: 'default',
                                transition: 'all 0.3s ease',
                            }}
                        >
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '14px',
                                background: `${stat.color}15`,
                                color: stat.color,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0, border: `1px solid ${stat.color}25`,
                            }}>
                                {stat.icon}
                            </div>
                            <div>
                                <p style={{ fontSize: '22px', fontWeight: 800, color: colors.text, lineHeight: 1 }}>{stat.value}</p>
                                <p style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '3px' }}>{stat.label}</p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* HOW IT WORKS */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                        background: colors.surfaceAlt,
                        borderRadius: '22px', padding: '36px 28px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '28px',
                    }}
                >
                    <h2 style={{ fontSize: '22px', fontWeight: 800, color: colors.text, textAlign: 'center', marginBottom: '24px' }}>
                        How ITS Works
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                        {howItWorks.map((step, i) => (
                            <div key={i} style={{ textAlign: 'center' }}>
                                <div style={{
                                    width: '60px', height: '60px', borderRadius: '16px',
                                    background: `${step.color}15`, color: step.color,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    margin: '0 auto 12px', border: `2px solid ${step.color}30`,
                                }}>
                                    {step.icon}
                                </div>
                                <span style={{ fontSize: '10px', fontWeight: 700, color: step.color, background: `${step.color}12`, padding: '3px 12px', borderRadius: '12px' }}>Step {step.step}</span>
                                <h4 style={{ fontSize: '14px', fontWeight: 700, color: colors.text, marginTop: '8px' }}>{step.title}</h4>
                                <p style={{ fontSize: '12px', color: colors.textSecondary }}>{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* TOPIC PERFORMANCE & RECENT ATTEMPTS */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginBottom: '28px' }}>
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        style={{ background: colors.surface, borderRadius: '22px', padding: '26px', border: `1px solid ${colors.border}` }}
                    >
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: colors.text, marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: isDark ? 'rgba(20,184,166,0.2)' : '#F0FDFA', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FiBarChart2 size={16} /></div>
                            Topic Performance
                        </h3>
                        {stats?.topicPerformance && stats.topicPerformance.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                {stats.topicPerformance.slice(0, 5).map((topic, i) => (
                                    <div key={i}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                            <span style={{ fontSize: '13px', fontWeight: 600, color: colors.text, textTransform: 'capitalize' }}>{topic.concept}</span>
                                            <span style={{ fontSize: '13px', fontWeight: 700, color: topic.accuracy >= 60 ? '#059669' : '#EF4444' }}>{topic.accuracy}%</span>
                                        </div>
                                        <div style={{ width: '100%', height: '7px', background: colors.border, borderRadius: '3px', overflow: 'hidden' }}>
                                            <motion.div style={{ height: '100%', borderRadius: '3px', background: topic.accuracy >= 60 ? '#059669' : '#EF4444' }} initial={{ width: 0 }} animate={{ width: `${topic.accuracy}%` }} transition={{ duration: 0.6, delay: i * 0.1 }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ textAlign: 'center', color: colors.textMuted, padding: '30px 0', fontSize: '13px' }}>Complete a quiz to see performance!</p>
                        )}
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        style={{ background: colors.surface, borderRadius: '22px', padding: '26px', border: `1px solid ${colors.border}` }}
                    >
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: colors.text, marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: isDark ? 'rgba(245,158,11,0.2)' : '#FFFBEB', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FiCalendar size={16} /></div>
                            Recent Attempts
                        </h3>
                        {stats?.attempts && stats.attempts.length > 0 ? (
                            stats.attempts.slice(0, 4).map((attempt, i) => (
                                <motion.div key={i} whileHover={{ x: 3 }} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', borderRadius: '10px', borderBottom: i < stats.attempts.slice(0, 4).length - 1 ? `1px solid ${colors.border}` : 'none' }}>
                                    <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: badgeConfig[attempt.badgeEarned]?.bg || '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                                        {badgeConfig[attempt.badgeEarned]?.icon || '🌱'}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '13px', fontWeight: 600, color: colors.text }}>Score: {attempt.score}% • {attempt.correctAnswers}/{attempt.totalQuestions}</p>
                                        <p style={{ fontSize: '11px', color: colors.textMuted }}>{new Date(attempt.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <p style={{ textAlign: 'center', color: colors.textMuted, padding: '30px 0', fontSize: '13px' }}>No attempts yet. Start a quiz!</p>
                        )}
                    </motion.div>
                </div>

                {/* AI FEATURES */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    style={{
                        background: colors.surfaceAlt,
                        borderRadius: '22px', padding: '30px 24px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '28px',
                    }}
                >
                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: colors.text, textAlign: 'center', marginBottom: '20px' }}>🤖 AI‑Powered Features</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                        {features.map((feat, i) => (
                            <motion.div key={i} whileHover={{ y: -3, borderColor: feat.color }} style={{ background: colors.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${colors.border}`, display: 'flex', alignItems: 'flex-start', gap: '14px', cursor: 'default', transition: 'all 0.3s ease' }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${feat.color}15`, color: feat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `1px solid ${feat.color}25` }}>
                                    {feat.icon}
                                </div>
                                <div>
                                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: colors.text }}>{feat.title}</h4>
                                    <p style={{ fontSize: '12px', color: colors.textSecondary, lineHeight: 1.4 }}>{feat.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* FEEDBACK SECTION */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '22px', padding: '30px 24px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '28px',
                    }}
                >
                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: colors.text, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FiMessageSquare size={20} color="#8B5CF6" /> Share Your Feedback
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                        <div>
                            <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
                                {[1,2,3,4,5].map((star) => (
                                    <motion.button
                                        key={star}
                                        whileHover={{ scale: 1.2 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => setFeedbackForm({...feedbackForm, rating: star})}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px', color: star <= feedbackForm.rating ? '#F59E0B' : '#CBD5E1', padding: 0 }}
                                    >
                                        ★
                                    </motion.button>
                                ))}
                            </div>
                            <textarea
                                value={feedbackForm.message}
                                onChange={(e) => setFeedbackForm({...feedbackForm, message: e.target.value})}
                                placeholder="Tell us about your experience with ITS..."
                                rows={3}
                                style={{
                                    width: '100%', padding: '12px', borderRadius: '12px',
                                    border: `1px solid ${colors.border}`,
                                    background: colors.surfaceAlt, color: colors.text,
                                    fontSize: '13px', fontFamily: "'Inter', sans-serif",
                                    resize: 'vertical', outline: 'none',
                                }}
                            />
                            <motion.button
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={submitFeedback}
                                disabled={submitting}
                                style={{
                                    marginTop: '10px', padding: '10px 20px',
                                    background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
                                    color: '#FFFFFF', border: 'none', borderRadius: '10px',
                                    fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                }}
                            >
                                <FiSend size={14} /> {submitting ? 'Submitting...' : 'Submit Feedback'}
                            </motion.button>
                        </div>
                        <div>
                            <h4 style={{ fontSize: '14px', fontWeight: 700, color: colors.text, marginBottom: '12px' }}>Recent Feedback</h4>
                            {feedbacks.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                                    {feedbacks.slice(0, 5).map((fb, i) => (
                                        <div key={i} style={{ padding: '10px', borderRadius: '10px', background: colors.surfaceAlt, border: `1px solid ${colors.border}` }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                <span style={{ fontSize: '12px', fontWeight: 600, color: colors.text }}>{fb.userName}</span>
                                                <span style={{ color: '#F59E0B', fontSize: '12px' }}>{'★'.repeat(fb.rating)}</span>
                                            </div>
                                            <p style={{ fontSize: '11px', color: colors.textSecondary, lineHeight: 1.4 }}>{fb.message}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ fontSize: '13px', color: colors.textMuted, textAlign: 'center', padding: '20px' }}>No feedback yet. Be the first!</p>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* FAQ */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '22px', padding: '28px 24px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '28px',
                    }}
                >
                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: colors.text, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FiHelpCircle size={20} color="#3B82F6" /> Frequently Asked Questions
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {faqs.map((faq, i) => (
                            <div key={i} style={{ border: `1px solid ${colors.border}`, borderRadius: '12px', overflow: 'hidden' }}>
                                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ width: '100%', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: openFaq === i ? colors.surfaceAlt : colors.surface, border: 'none', cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '13px', fontWeight: 600, color: colors.text }}>
                                    {faq.q}
                                    <FiChevronDown size={14} style={{ transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease', color: colors.textSecondary }} />
                                </button>
                                {openFaq === i && (
                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ padding: '0 18px 14px', fontSize: '12px', color: colors.textSecondary, lineHeight: 1.6 }}>
                                        {faq.a}
                                    </motion.div>
                                )}
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* FOOTER */}
                <div style={{
                    background: colors.footerBg,
                    borderRadius: '22px', padding: '40px 32px', color: '#F1F5F9',
                }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '32px' }}>
                        <div>
                            <MainLogo width={300} height={70} />
                            <p style={{ fontSize: '12px', color: '#94A3B8', marginTop: '14px', lineHeight: 1.6 }}>
                                AI‑powered adaptive learning for C++ programming with intelligent quizzes, real‑time explanations, and personalized recommendations.
                            </p>
                        </div>
                        <div>
                            <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px', color: '#FFFFFF' }}>Quick Links</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {[{ label: 'Start Quiz', onClick: () => navigate('/quiz') }, { label: 'Progress', onClick: () => navigate('/progress') }, { label: 'Resources', onClick: () => navigate('/recommendations') }].map((link, i) => (
                                    <button key={i} onClick={link.onClick} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '12px', textAlign: 'left', fontFamily: "'Inter', sans-serif", padding: 0 }}
                                        onMouseEnter={(e) => e.target.style.color = '#FFFFFF'} onMouseLeave={(e) => e.target.style.color = '#94A3B8'}>{link.label}</button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px', color: '#FFFFFF' }}>Contact</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <p style={{ fontSize: '12px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '8px' }}><FiMail size={13} /> its.support@example.com</p>
                                <p style={{ fontSize: '12px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '8px' }}><FiMapPin size={13} /> COMSATS University, Vehari</p>
                                <p style={{ fontSize: '12px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '8px' }}><FiGlobe size={13} /> Pakistan</p>
                            </div>
                        </div>
                    </div>
                    <div style={{ borderTop: '1px solid #334155', marginTop: '28px', paddingTop: '16px', textAlign: 'center' }}>
                        <p style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                            <FiCpu size={12} color="#3B82F6" /> ITS • Intelligent Tutoring System • © 2026
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;