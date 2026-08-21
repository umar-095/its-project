import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiPlay, FiTrendingUp, FiAward, FiTarget,
    FiStar, FiZap, FiCpu, FiArrowRight, FiBarChart2,
    FiActivity, FiHexagon, FiCalendar, FiBookOpen,
    FiHelpCircle, FiChevronDown, FiMail, FiMapPin,
    FiShield, FiLayers, FiMonitor, FiGlobe,
    FiSend, FiMessageSquare, FiCheckCircle, FiClock,
    FiUser, FiRefreshCw, FiDroplet, FiGrid, FiPhone
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import MainLogo from '../components/MainLogo';
import HeroEntity from '../components/HeroEntity';
import { progressAPI, feedbackAPI } from '../services/api';
import { toast } from 'react-toastify';
import { settingsAPI } from '../services/api';

const Dashboard = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const howItWorksRef = useRef(null);
    const [stats, setStats] = useState(null);
    const [openFaq, setOpenFaq] = useState(null);
    const [feedbacks, setFeedbacks] = useState([]);
    const [feedbackForm, setFeedbackForm] = useState({ rating: 5, message: '' });
    const [submitting, setSubmitting] = useState(false);
    const [settings, setSettings] = useState({ enableFeedback: true, enableNotifications: true });
    
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await settingsAPI.getPublic();
                if (response.data.success) {
                    setSettings(response.data.data);
                }
            } catch (error) {
                console.log('Using default settings');
            }
        };
        fetchSettings();
    }, []);
    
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

    // Scroll to How It Works section
    const scrollToHowItWorks = () => {
        if (howItWorksRef.current) {
            howItWorksRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

    // Enhanced Features with better descriptions
    const features = [
        { icon: <FiCpu size={24} />, title: 'AI Synthesis Clone™', desc: 'Real-time personalized explanations that adapt to your learning style', color: '#2563EB', gradient: 'linear-gradient(135deg, #2563EB, #1D4ED8)' },
        { icon: <FiActivity size={24} />, title: 'Adaptive Quizzes', desc: 'Dynamic difficulty that grows with your skill level', color: '#0D9488', gradient: 'linear-gradient(135deg, #0D9488, #0F766E)' },
        { icon: <FiHexagon size={24} />, title: 'Smart Recommendations', desc: 'AI-curated resources tailored to your learning needs', color: '#D97706', gradient: 'linear-gradient(135deg, #D97706, #B45309)' },
        { icon: <FiBarChart2 size={24} />, title: 'Progress Analytics', desc: 'Visual insights to track your growth and mastery', color: '#7C3AED', gradient: 'linear-gradient(135deg, #7C3AED, #6D28D9)' },
        { icon: <FiLayers size={24} />, title: 'Learning Paths', desc: 'Structured C++ curriculum from fundamentals to advanced', color: '#EC4899', gradient: 'linear-gradient(135deg, #EC4899, #DB2777)' },
        { icon: <FiShield size={24} />, title: 'Secure & Private', desc: 'Your data is encrypted and never shared with third parties', color: '#059669', gradient: 'linear-gradient(135deg, #059669, #047857)' },
    ];

    // Enhanced How It Works with better visuals
    const howItWorks = [
        { 
            step: '01', 
            icon: <FiPlay size={28} />, 
            title: 'Take Adaptive Quiz', 
            desc: 'Start with a personalized quiz that adapts to your current skill level. Answer C++ questions that challenge you just right.',
            details: [
                '30 adaptive questions per quiz',
                'Questions adjust difficulty in real-time',
                'Coverage of multiple C++ concepts'
            ],
            color: '#2563EB',
            gradient: 'linear-gradient(135deg, #2563EB20, #2563EB05)'
        },
        { 
            step: '02', 
            icon: <FiCpu size={28} />, 
            title: 'AI Explains Everything', 
            desc: 'Our AI Synthesis Clone™ provides instant, personalized explanations for every question - right when you need them.',
            details: [
                'Real-time explanation generation',
                'Personalized to your learning style',
                'Concept-based breakdowns'
            ],
            color: '#0D9488',
            gradient: 'linear-gradient(135deg, #0D948820, #0D948805)'
        },
        { 
            step: '03', 
            icon: <FiBookOpen size={28} />, 
            title: 'Get Curated Resources', 
            desc: 'Based on your performance, ITS recommends the best resources to strengthen your weak areas.',
            details: [
                'AI-powered recommendations',
                'Video tutorials and articles',
                'Practice problems curated for you'
            ],
            color: '#D97706',
            gradient: 'linear-gradient(135deg, #D9770620, #D9770605)'
        },
        { 
            step: '04', 
            icon: <FiTrendingUp size={28} />, 
            title: 'Track Your Growth', 
            desc: 'Visual analytics show your progress across topics, badges earned, and areas for improvement.',
            details: [
                'Topic-wise performance tracking',
                'Badge progression system',
                'Detailed quiz history'
            ],
            color: '#7C3AED',
            gradient: 'linear-gradient(135deg, #7C3AED20, #7C3AED05)'
        },
    ];

    // Premium Learning Benefits
    const learningBenefits = [
        { icon: <FiCheckCircle size={18} />, text: 'Learn at your own pace', color: '#2563EB' },
        { icon: <FiClock size={18} />, text: 'Flexible learning schedule', color: '#0D9488' },
        { icon: <FiUser size={18} />, text: 'Personalized learning experience', color: '#7C3AED' },
        { icon: <FiActivity size={18} />, text: 'Accelerated skill development', color: '#D97706' },
        { icon: <FiRefreshCw size={18} />, text: 'Continuous progress tracking', color: '#059669' },
        { icon: <FiAward size={18} />, text: 'Earn badges and certifications', color: '#EC4899' },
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
                
                {/* ========== HERO SECTION (UNCHANGED) ========== */}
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
                                onClick={scrollToHowItWorks}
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
                    <HeroEntity size={480} />
                </motion.div>

                {/* ========== ENHANCED STATS GRID ========== */}
                <div style={{ marginBottom: '40px' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '18px',
                        }}
                    >
                        <div>
                            <h2 style={{ fontSize: '20px', fontWeight: 700, color: colors.text, marginBottom: '4px' }}>
                                Your Progress Overview
                            </h2>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                                Track your learning journey at a glance
                            </p>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/progress')}
                            style={{
                                padding: '8px 20px',
                                background: 'none',
                                color: colors.primary,
                                border: `1px solid ${colors.border}`,
                                borderRadius: '10px',
                                fontSize: '13px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                transition: 'all 0.3s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.background = colors.primary;
                                e.target.style.color = '#FFFFFF';
                                e.target.style.borderColor = colors.primary;
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.background = 'none';
                                e.target.style.color = colors.primary;
                                e.target.style.borderColor = colors.border;
                            }}
                        >
                            View Full Progress <FiArrowRight size={14} />
                        </motion.button>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: '16px',
                        }}
                    >
                        {realStats.map((stat, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -6, boxShadow: `0 12px 30px ${stat.color}25` }}
                                style={{
                                    background: colors.surface,
                                    borderRadius: '20px',
                                    padding: '24px 20px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '16px',
                                    border: `1px solid ${colors.border}`,
                                    cursor: 'default',
                                    transition: 'all 0.3s ease',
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
                                    background: `${stat.color}08`,
                                    pointerEvents: 'none',
                                }} />
                                <div style={{
                                    width: '52px',
                                    height: '52px',
                                    borderRadius: '14px',
                                    background: `${stat.color}12`,
                                    color: stat.color,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    border: `1px solid ${stat.color}20`,
                                    position: 'relative',
                                    zIndex: 1,
                                }}>
                                    {stat.icon}
                                </div>
                                <div style={{ position: 'relative', zIndex: 1 }}>
                                    <p style={{ fontSize: '24px', fontWeight: 800, color: colors.text, lineHeight: 1 }}>
                                        {stat.value}
                                    </p>
                                    <p style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '2px' }}>
                                        {stat.label}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>

                {/* ========== ENHANCED HOW IT WORKS SECTION ========== */}
                <motion.div
                    ref={howItWorksRef}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                        background: colors.surfaceAlt,
                        borderRadius: '28px',
                        padding: '56px 40px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '40px',
                        position: 'relative',
                        overflow: 'hidden',
                    }}
                >
                    {/* Premium Decorative Elements */}
                    <div style={{
                        position: 'absolute',
                        top: '-150px',
                        right: '-150px',
                        width: '400px',
                        height: '400px',
                        borderRadius: '50%',
                        background: isDark ? 'rgba(59,130,246,0.04)' : 'rgba(59,130,246,0.06)',
                        pointerEvents: 'none',
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: '-120px',
                        left: '-120px',
                        width: '300px',
                        height: '300px',
                        borderRadius: '50%',
                        background: isDark ? 'rgba(13,148,136,0.04)' : 'rgba(13,148,136,0.06)',
                        pointerEvents: 'none',
                    }} />
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '600px',
                        height: '600px',
                        borderRadius: '50%',
                        border: `1px solid ${isDark ? 'rgba(59,130,246,0.05)' : 'rgba(59,130,246,0.08)'}`,
                        pointerEvents: 'none',
                    }} />

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        {/* Section Header */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            style={{ textAlign: 'center', marginBottom: '48px' }}
                        >
                            <div style={{
                                display: 'inline-block',
                                padding: '6px 20px',
                                borderRadius: '30px',
                                fontSize: '12px',
                                fontWeight: 600,
                                background: isDark ? 'rgba(59,130,246,0.2)' : '#EFF6FF',
                                color: colors.primary,
                                marginBottom: '14px',
                                letterSpacing: '0.8px',
                                textTransform: 'uppercase',
                            }}>
                                🚀 Your Learning Journey
                            </div>
                            <h2 style={{
                                fontSize: '32px',
                                fontWeight: 800,
                                color: colors.text,
                                marginBottom: '12px',
                                letterSpacing: '-0.5px',
                            }}>
                                How ITS Works
                            </h2>
                            <p style={{
                                fontSize: '17px',
                                color: colors.textSecondary,
                                maxWidth: '600px',
                                margin: '0 auto',
                                lineHeight: 1.7,
                            }}>
                                Four simple steps to master C++ programming with AI-powered guidance
                            </p>
                        </motion.div>

                        {/* Premium Steps Grid */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                            gap: '24px',
                            marginBottom: '48px',
                        }}>
                            {howItWorks.map((step, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 * (i + 1) }}
                                    whileHover={{ y: -8, boxShadow: `0 20px 50px ${step.color}25` }}
                                    style={{
                                        background: colors.surface,
                                        borderRadius: '24px',
                                        padding: '32px 28px',
                                        border: `1px solid ${colors.border}`,
                                        transition: 'all 0.4s ease',
                                        position: 'relative',
                                        overflow: 'hidden',
                                    }}
                                >
                                    <div style={{
                                        position: 'absolute',
                                        top: '-60px',
                                        right: '-60px',
                                        width: '160px',
                                        height: '160px',
                                        borderRadius: '50%',
                                        background: step.gradient,
                                        pointerEvents: 'none',
                                        opacity: 0.4,
                                    }} />
                                    <div style={{ position: 'relative', zIndex: 1 }}>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '16px',
                                            marginBottom: '16px',
                                        }}>
                                            <div style={{
                                                width: '60px',
                                                height: '60px',
                                                borderRadius: '18px',
                                                background: `${step.color}15`,
                                                color: step.color,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                border: `2px solid ${step.color}25`,
                                                flexShrink: 0,
                                            }}>
                                                {step.icon}
                                            </div>
                                            <div>
                                                <span style={{
                                                    fontSize: '11px',
                                                    fontWeight: 700,
                                                    color: step.color,
                                                    background: `${step.color}12`,
                                                    padding: '3px 14px',
                                                    borderRadius: '30px',
                                                    display: 'inline-block',
                                                    letterSpacing: '0.5px',
                                                }}>
                                                    Step {step.step}
                                                </span>
                                                <h4 style={{
                                                    fontSize: '18px',
                                                    fontWeight: 700,
                                                    color: colors.text,
                                                    marginTop: '6px',
                                                }}>
                                                    {step.title}
                                                </h4>
                                            </div>
                                        </div>

                                        <p style={{
                                            fontSize: '14px',
                                            color: colors.textSecondary,
                                            lineHeight: 1.7,
                                            marginBottom: '16px',
                                        }}>
                                            {step.desc}
                                        </p>

                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '6px',
                                        }}>
                                            {step.details.map((detail, idx) => (
                                                <div key={idx} style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '10px',
                                                    fontSize: '13px',
                                                    color: colors.textSecondary,
                                                    padding: '4px 0',
                                                }}>
                                                    <span style={{
                                                        color: step.color,
                                                        fontSize: '16px',
                                                        fontWeight: 300,
                                                    }}>✦</span>
                                                    {detail}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Premium Benefits Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            style={{
                                background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                                borderRadius: '20px',
                                padding: '28px 32px',
                                border: `1px solid ${colors.border}`,
                                marginBottom: '32px',
                            }}
                        >
                            <h4 style={{
                                fontSize: '15px',
                                fontWeight: 700,
                                color: colors.text,
                                marginBottom: '18px',
                                textAlign: 'center',
                                letterSpacing: '0.3px',
                            }}>
                                ✨ Why Students Love ITS
                            </h4>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                                gap: '10px',
                            }}>
                                {learningBenefits.map((benefit, idx) => (
                                    <div key={idx} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        fontSize: '13px',
                                        color: colors.textSecondary,
                                        padding: '10px 14px',
                                        borderRadius: '12px',
                                        background: colors.surface,
                                        border: `1px solid ${colors.border}`,
                                        transition: 'all 0.3s ease',
                                        cursor: 'default',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = benefit.color;
                                        e.currentTarget.style.boxShadow = `0 4px 15px ${benefit.color}15`;
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = colors.border;
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}>
                                        <span style={{ color: benefit.color }}>{benefit.icon}</span>
                                        {benefit.text}
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Premium Call to Action */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            style={{
                                textAlign: 'center',
                                paddingTop: '32px',
                                borderTop: `1px solid ${colors.border}`,
                            }}
                        >
                            <p style={{
                                fontSize: '16px',
                                color: colors.textSecondary,
                                marginBottom: '16px',
                                fontWeight: 500,
                            }}>
                                Ready to start your C++ learning journey?
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.06, boxShadow: '0 20px 50px rgba(37,99,235,0.35)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/quiz')}
                                style={{
                                    padding: '16px 48px',
                                    background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '16px',
                                    fontSize: '17px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    boxShadow: '0 8px 30px rgba(37,99,235,0.25)',
                                    transition: 'all 0.3s ease',
                                }}
                            >
                                <FiZap size={22} /> Start Learning Now
                            </motion.button>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ========== VIEW PROGRESS & ACTIVITY LINKS ========== */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ delay: 0.35 }}
                    style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
                        gap: '24px', 
                        marginBottom: '40px' 
                    }}
                >
                    {/* Topic Performance Card - Premium */}
                    <motion.div 
                        whileHover={{ y: -8, boxShadow: '0 20px 50px rgba(13,148,136,0.25)' }}
                        onClick={() => navigate('/progress')}
                        style={{ 
                            background: `linear-gradient(135deg, ${isDark ? '#0D948820' : '#F0FDFA'}, ${colors.surface})`, 
                            borderRadius: '24px', 
                            padding: '36px 32px', 
                            border: `1px solid ${colors.border}`, 
                            cursor: 'pointer', 
                            transition: 'all 0.4s ease', 
                            textAlign: 'center',
                            position: 'relative',
                            overflow: 'hidden',
                        }}
                    >
                        <div style={{
                            position: 'absolute',
                            top: '-80px',
                            right: '-80px',
                            width: '200px',
                            height: '200px',
                            borderRadius: '50%',
                            background: 'rgba(13,148,136,0.06)',
                            pointerEvents: 'none',
                        }} />
                        <div style={{ 
                            width: '64px', 
                            height: '64px', 
                            borderRadius: '18px', 
                            background: 'rgba(13,148,136,0.15)', 
                            color: '#0D9488', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            margin: '0 auto 18px',
                            border: `1px solid rgba(13,148,136,0.2)`,
                            position: 'relative',
                            zIndex: 1,
                        }}>
                            <FiBarChart2 size={30} />
                        </div>
                        <h3 style={{ fontSize: '20px', fontWeight: 700, color: colors.text, marginBottom: '10px', position: 'relative', zIndex: 1 }}>
                            Topic Performance
                        </h3>
                        <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '20px', lineHeight: 1.6, position: 'relative', zIndex: 1 }}>
                            Track your mastery across different C++ concepts. See which topics you excel at and where you need more practice.
                        </p>
                        <span style={{ 
                            fontSize: '13px', 
                            fontWeight: 600, 
                            color: '#0D9488', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            gap: '8px',
                            position: 'relative',
                            zIndex: 1,
                        }}>
                            View Details <FiArrowRight size={16} />
                        </span>
                    </motion.div>

                    {/* Recent Activity Card - Premium */}
                    <motion.div 
                        whileHover={{ y: -8, boxShadow: '0 20px 50px rgba(217,119,6,0.25)' }}
                        onClick={() => navigate('/progress')}
                        style={{ 
                            background: `linear-gradient(135deg, ${isDark ? '#D9770620' : '#FFFBEB'}, ${colors.surface})`, 
                            borderRadius: '24px', 
                            padding: '36px 32px', 
                            border: `1px solid ${colors.border}`, 
                            cursor: 'pointer', 
                            transition: 'all 0.4s ease', 
                            textAlign: 'center',
                            position: 'relative',
                            overflow: 'hidden',
                        }}
                    >
                        <div style={{
                            position: 'absolute',
                            top: '-80px',
                            right: '-80px',
                            width: '200px',
                            height: '200px',
                            borderRadius: '50%',
                            background: 'rgba(217,119,6,0.06)',
                            pointerEvents: 'none',
                        }} />
                        <div style={{ 
                            width: '64px', 
                            height: '64px', 
                            borderRadius: '18px', 
                            background: 'rgba(217,119,6,0.15)', 
                            color: '#D97706', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            margin: '0 auto 18px',
                            border: `1px solid rgba(217,119,6,0.2)`,
                            position: 'relative',
                            zIndex: 1,
                        }}>
                            <FiCalendar size={30} />
                        </div>
                        <h3 style={{ fontSize: '20px', fontWeight: 700, color: colors.text, marginBottom: '10px', position: 'relative', zIndex: 1 }}>
                            Recent Quiz Activity
                        </h3>
                        <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '20px', lineHeight: 1.6, position: 'relative', zIndex: 1 }}>
                            Review your quiz history, scores, and badges. Monitor your learning progress over time.
                        </p>
                        <span style={{ 
                            fontSize: '13px', 
                            fontWeight: 600, 
                            color: '#D97706', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            gap: '8px',
                            position: 'relative',
                            zIndex: 1,
                        }}>
                            View History <FiArrowRight size={16} />
                        </span>
                    </motion.div>
                </motion.div>

                {/* ========== AI FEATURES - Premium Grid ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    style={{
                        background: colors.surfaceAlt,
                        borderRadius: '28px',
                        padding: '40px 32px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '40px',
                        position: 'relative',
                        overflow: 'hidden',
                    }}
                >
                    <div style={{
                        position: 'absolute',
                        top: '-100px',
                        right: '-100px',
                        width: '300px',
                        height: '300px',
                        borderRadius: '50%',
                        background: isDark ? 'rgba(124,58,237,0.04)' : 'rgba(124,58,237,0.06)',
                        pointerEvents: 'none',
                    }} />
                    
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                            <h3 style={{ fontSize: '24px', fontWeight: 800, color: colors.text, marginBottom: '6px' }}>
                                🤖 AI‑Powered Features
                            </h3>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                                Intelligent technology that adapts to your learning style
                            </p>
                        </div>
                        
                        <div style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                            gap: '16px' 
                        }}>
                            {features.map((feat, i) => (
                                <motion.div 
                                    key={i} 
                                    whileHover={{ y: -4, boxShadow: `0 12px 35px ${feat.color}20` }}
                                    style={{ 
                                        background: colors.surface, 
                                        borderRadius: '18px', 
                                        padding: '22px 20px', 
                                        border: `1px solid ${colors.border}`, 
                                        display: 'flex', 
                                        alignItems: 'flex-start', 
                                        gap: '16px', 
                                        cursor: 'default', 
                                        transition: 'all 0.3s ease',
                                    }}
                                >
                                    <div style={{ 
                                        width: '48px', 
                                        height: '48px', 
                                        borderRadius: '14px', 
                                        background: `${feat.color}12`, 
                                        color: feat.color, 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center', 
                                        flexShrink: 0, 
                                        border: `1px solid ${feat.color}20`,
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
                        </div>
                    </div>
                </motion.div>

                {/* ========== FEEDBACK & FAQ - Two Column Layout ========== */}
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
                    gap: '24px',
                    marginBottom: '40px',
                }}>
                    {/* FEEDBACK SECTION */}
                    {settings.enableFeedback && (
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.55 }}
                            style={{
                                background: colors.surface,
                                borderRadius: '24px',
                                padding: '32px 28px',
                                border: `1px solid ${colors.border}`,
                            }}
                        >
                            <h3 style={{ 
                                fontSize: '18px', 
                                fontWeight: 700, 
                                color: colors.text, 
                                marginBottom: '20px', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '10px' 
                            }}>
                                <div style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '10px',
                                    background: 'rgba(139,92,246,0.15)',
                                    color: '#8B5CF6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    <FiMessageSquare size={18} />
                                </div>
                                Share Your Feedback
                            </h3>
                            <div>
                                <div style={{ display: 'flex', gap: '4px', marginBottom: '14px' }}>
                                    {[1,2,3,4,5].map((star) => (
                                        <motion.button
                                            key={star}
                                            whileHover={{ scale: 1.3 }}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => setFeedbackForm({...feedbackForm, rating: star})}
                                            style={{ 
                                                background: 'none', 
                                                border: 'none', 
                                                cursor: 'pointer', 
                                                fontSize: '28px', 
                                                color: star <= feedbackForm.rating ? '#F59E0B' : '#CBD5E1', 
                                                padding: 0,
                                                transition: 'all 0.2s ease',
                                            }}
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
                                        width: '100%',
                                        padding: '14px',
                                        borderRadius: '14px',
                                        border: `1px solid ${colors.border}`,
                                        background: colors.surfaceAlt,
                                        color: colors.text,
                                        fontSize: '13px',
                                        fontFamily: "'Inter', sans-serif",
                                        resize: 'vertical',
                                        outline: 'none',
                                        transition: 'all 0.3s ease',
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#8B5CF6';
                                        e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.15)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = colors.border;
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={submitFeedback}
                                    disabled={submitting}
                                    style={{
                                        marginTop: '12px',
                                        padding: '12px 24px',
                                        background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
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
                                        width: '100%',
                                        justifyContent: 'center',
                                        transition: 'all 0.3s ease',
                                        opacity: submitting ? 0.7 : 1,
                                    }}
                                >
                                    <FiSend size={16} /> {submitting ? 'Submitting...' : 'Submit Feedback'}
                                </motion.button>
                            </div>
                            
                            {/* Recent Feedback */}
                            <div style={{ marginTop: '20px' }}>
                                <h4 style={{ fontSize: '14px', fontWeight: 600, color: colors.text, marginBottom: '12px' }}>
                                    Recent Feedback
                                </h4>
                                {feedbacks.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '160px', overflowY: 'auto' }}>
                                        {feedbacks.slice(0, 4).map((fb, i) => (
                                            <div key={i} style={{ 
                                                padding: '10px 14px', 
                                                borderRadius: '12px', 
                                                background: colors.surfaceAlt, 
                                                border: `1px solid ${colors.border}`,
                                                transition: 'all 0.3s ease',
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                    <span style={{ fontSize: '12px', fontWeight: 600, color: colors.text }}>{fb.userName}</span>
                                                    <span style={{ color: '#F59E0B', fontSize: '12px' }}>{'★'.repeat(fb.rating)}</span>
                                                </div>
                                                <p style={{ fontSize: '12px', color: colors.textSecondary, lineHeight: 1.4 }}>{fb.message}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ fontSize: '13px', color: colors.textMuted, textAlign: 'center', padding: '16px' }}>
                                        No feedback yet. Be the first!
                                    </p>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* FAQ SECTION */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        style={{
                            background: colors.surface,
                            borderRadius: '24px',
                            padding: '32px 28px',
                            border: `1px solid ${colors.border}`,
                        }}
                    >
                        <h3 style={{ 
                            fontSize: '18px', 
                            fontWeight: 700, 
                            color: colors.text, 
                            marginBottom: '20px', 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '10px' 
                        }}>
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '10px',
                                background: 'rgba(59,130,246,0.15)',
                                color: '#3B82F6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                <FiHelpCircle size={18} />
                            </div>
                            Frequently Asked Questions
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {faqs.slice(0, 4).map((faq, i) => (
                                <div key={i} style={{ 
                                    border: `1px solid ${colors.border}`, 
                                    borderRadius: '12px', 
                                    overflow: 'hidden',
                                    transition: 'all 0.3s ease',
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
                                            transition: 'all 0.3s ease',
                                        }}
                                    >
                                        {faq.q}
                                        <FiChevronDown 
                                            size={16} 
                                            style={{ 
                                                transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0deg)', 
                                                transition: 'transform 0.3s ease', 
                                                color: colors.textSecondary,
                                                flexShrink: 0,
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
                </div>

                {/* ========== FOOTER - Premium ========== */}
                <div style={{
                    background: colors.footerBg,
                    borderRadius: '28px',
                    padding: '48px 40px',
                    color: '#F1F5F9',
                    position: 'relative',
                    overflow: 'hidden',
                }}>
                    <div style={{
                        position: 'absolute',
                        top: '-100px',
                        right: '-100px',
                        width: '300px',
                        height: '300px',
                        borderRadius: '50%',
                        background: 'rgba(59,130,246,0.05)',
                        pointerEvents: 'none',
                    }} />
                    
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
                            gap: '40px' 
                        }}>
                            <div>
                                <MainLogo width={240} height={50} />
                                <p style={{ fontSize: '13px', color: '#94A3B8', marginTop: '16px', lineHeight: 1.7 }}>
                                    AI‑powered adaptive learning for C++ programming with intelligent quizzes, 
                                    real‑time explanations, and personalized recommendations.
                                </p>
                            </div>
                            <div>
                                <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px', color: '#FFFFFF' }}>
                                    Quick Links
                                </h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {[
                                        { label: 'Start Quiz', icon: <FiZap size={14} />, onClick: () => navigate('/quiz') }, 
                                        { label: 'Progress', icon: <FiBarChart2 size={14} />, onClick: () => navigate('/progress') }, 
                                        { label: 'Resources', icon: <FiBookOpen size={14} />, onClick: () => navigate('/recommendations') }
                                    ].map((link, i) => (
                                        <button 
                                            key={i} 
                                            onClick={link.onClick} 
                                            style={{ 
                                                background: 'none', 
                                                border: 'none', 
                                                color: '#94A3B8', 
                                                cursor: 'pointer', 
                                                fontSize: '13px', 
                                                textAlign: 'left', 
                                                fontFamily: "'Inter', sans-serif", 
                                                padding: '6px 0',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                transition: 'all 0.3s ease',
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.color = '#FFFFFF';
                                                e.currentTarget.style.transform = 'translateX(4px)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.color = '#94A3B8';
                                                e.currentTarget.style.transform = 'translateX(0)';
                                            }}
                                        >
                                            {link.icon} {link.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px', color: '#FFFFFF' }}>
                                    Contact
                                </h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <p style={{ fontSize: '13px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <FiMail size={14} /> its.support@example.com
                                    </p>
                                    <p style={{ fontSize: '13px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <FiPhone size={14} /> 03296824960
                                    </p>
                                    <p style={{ fontSize: '13px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <FiGlobe size={14} /> Pakistan
                                    </p>
                                </div>
                            </div>
                        </div>
                        
                        <div style={{ 
                            borderTop: '1px solid rgba(255,255,255,0.08)', 
                            marginTop: '32px', 
                            paddingTop: '20px', 
                            textAlign: 'center' 
                        }}>
                            <p style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <FiCpu size={14} color="#3B82F6" /> 
                                ITS • Intelligent Tutoring System • © 2026
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;