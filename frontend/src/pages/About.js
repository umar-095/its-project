import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiPlay, FiTrendingUp, FiAward, FiTarget,
    FiStar, FiZap, FiCpu, FiArrowRight, FiBarChart2,
    FiActivity, FiHexagon, FiCalendar, FiBookOpen,
    FiShield, FiLayers, FiMonitor, FiGlobe,
    FiCheckCircle, FiClock, FiUser, FiRefreshCw,
    FiHelpCircle, FiChevronDown, FiMail, FiPhone,
    FiArrowLeft
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import MainLogo from '../components/MainLogo';

const About = () => {
    const navigate = useNavigate();
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [openFaq, setOpenFaq] = React.useState(null);

    const colors = {
        bg: isDark ? '#0A0F1E' : '#FFFFFF',
        surface: isDark ? '#141E33' : '#FFFFFF',
        surfaceAlt: isDark ? '#0D1525' : '#F8FAFC',
        border: isDark ? '#1E2D45' : '#E2E8F0',
        text: isDark ? '#E8EDF5' : '#1E293B',
        textSecondary: isDark ? '#8B9DC3' : '#64748B',
        textMuted: isDark ? '#5A6E8E' : '#94A3B8',
        footerBg: isDark ? '#0D1525' : '#1E293B',
    };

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

    const learningBenefits = [
        { icon: <FiCheckCircle size={18} />, text: 'Learn at your own pace', color: '#2563EB' },
        { icon: <FiClock size={18} />, text: 'Flexible learning schedule', color: '#0D9488' },
        { icon: <FiUser size={18} />, text: 'Personalized learning experience', color: '#7C3AED' },
        { icon: <FiActivity size={18} />, text: 'Accelerated skill development', color: '#D97706' },
        { icon: <FiRefreshCw size={18} />, text: 'Continuous progress tracking', color: '#059669' },
        { icon: <FiAward size={18} />, text: 'Earn badges and certifications', color: '#EC4899' },
    ];

    const features = [
        { icon: <FiCpu size={24} />, title: 'AI Synthesis Clone™', desc: 'Real-time personalized explanations that adapt to your learning style', color: '#2563EB' },
        { icon: <FiActivity size={24} />, title: 'Adaptive Quizzes', desc: 'Dynamic difficulty that grows with your skill level', color: '#0D9488' },
        { icon: <FiHexagon size={24} />, title: 'Smart Recommendations', desc: 'AI-curated resources tailored to your learning needs', color: '#D97706' },
        { icon: <FiBarChart2 size={24} />, title: 'Progress Analytics', desc: 'Visual insights to track your growth and mastery', color: '#7C3AED' },
        { icon: <FiLayers size={24} />, title: 'Learning Paths', desc: 'Structured C++ curriculum from fundamentals to advanced', color: '#EC4899' },
        { icon: <FiShield size={24} />, title: 'Secure & Private', desc: 'Your data is encrypted and never shared with third parties', color: '#059669' },
    ];

    const faqs = [
        { q: 'What is ITS?', a: 'ITS is an AI‑powered adaptive learning platform for C++ programming. It personalizes your education through intelligent quizzes, real‑time Synthesis Clone™ explanations, and smart recommendations tailored to your knowledge level.' },
        { q: 'How does Synthesis Clone work?', a: 'Synthesis Clone™ uses machine learning to generate explanations based on your badge level, past mistakes, and learning style. It creates personalized definitions, worked examples, and problem‑solving strategies.' },
        { q: 'Is my data secure?', a: 'Absolutely. All data is AES‑256 encrypted via HTTPS/TLS 1.3. Passwords are bcrypt‑hashed. We implement role‑based access control and never share your personal information with third parties.' },
        { q: 'What C++ topics are covered?', a: 'ITS covers C++ fundamentals, OOP, data structures, and advanced concepts like pointers and memory management. The quiz bank has 750+ adaptive questions across Beginner, Intermediate, and Advanced levels.' },
        { q: 'How does adaptive difficulty work?', a: 'Our engine analyzes your cumulative score in real‑time. Above 80% moves you to Advanced questions, 50‑79% keeps Intermediate, and below 50% shifts to Beginner. Your final score determines your proficiency badge.' },
        { q: 'Can I track my progress?', a: 'Yes! The Progress page provides detailed analytics including topic-wise performance, quiz history, recent vs overall performance, and visual charts to track your growth over time.' },
    ];

    return (
        <div style={{ minHeight: '100vh', background: colors.bg, transition: 'background 0.4s ease' }}>
            <Navbar />

            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '28px 24px 48px' }}>

                {/* ========== HEADER ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        marginBottom: '40px',
                    }}
                >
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
                            transition: 'all 0.3s ease',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = '#2563EB';
                            e.currentTarget.style.color = '#2563EB';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = colors.border;
                            e.currentTarget.style.color = colors.textSecondary;
                        }}
                    >
                        <FiArrowLeft size={18} /> Back
                    </motion.button>
                    <div>
                        <h1 style={{ fontSize: '28px', fontWeight: 800, color: colors.text, letterSpacing: '-0.5px' }}>
                            About ITS
                        </h1>
                        <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                            Learn how our intelligent tutoring system works
                        </p>
                    </div>
                </motion.div>

                {/* ========== HOW IT WORKS ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{
                        background: colors.surfaceAlt,
                        borderRadius: '28px',
                        padding: '48px 36px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '40px',
                        position: 'relative',
                        overflow: 'hidden',
                    }}
                >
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

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                            <div style={{
                                display: 'inline-block',
                                padding: '6px 20px',
                                borderRadius: '30px',
                                fontSize: '12px',
                                fontWeight: 600,
                                background: isDark ? 'rgba(59,130,246,0.2)' : '#EFF6FF',
                                color: '#2563EB',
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
                        </div>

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
                    </div>
                </motion.div>

                {/* ========== WHY STUDENTS LOVE ITS ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '28px',
                        padding: '40px 32px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '40px',
                    }}
                >
                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <div style={{
                            display: 'inline-block',
                            padding: '6px 20px',
                            borderRadius: '30px',
                            fontSize: '12px',
                            fontWeight: 600,
                            background: isDark ? 'rgba(217,119,6,0.2)' : '#FFFBEB',
                            color: '#D97706',
                            marginBottom: '14px',
                            letterSpacing: '0.8px',
                            textTransform: 'uppercase',
                        }}>
                            ⭐ Student Benefits
                        </div>
                        <h2 style={{
                            fontSize: '28px',
                            fontWeight: 800,
                            color: colors.text,
                            marginBottom: '12px',
                        }}>
                            Why Students Love ITS
                        </h2>
                        <p style={{
                            fontSize: '16px',
                            color: colors.textSecondary,
                            maxWidth: '600px',
                            margin: '0 auto',
                            lineHeight: 1.7,
                        }}>
                            Designed to make learning effective, engaging, and enjoyable
                        </p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                        gap: '12px',
                        marginBottom: '40px',
                    }}>
                        {learningBenefits.map((benefit, idx) => (
                            <motion.div
                                key={idx}
                                whileHover={{ y: -4, boxShadow: `0 8px 25px ${benefit.color}15` }}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    fontSize: '14px',
                                    color: colors.textSecondary,
                                    padding: '16px 18px',
                                    borderRadius: '14px',
                                    background: colors.surfaceAlt,
                                    border: `1px solid ${colors.border}`,
                                    transition: 'all 0.3s ease',
                                    cursor: 'default',
                                }}
                            >
                                <span style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '10px',
                                    background: `${benefit.color}15`,
                                    color: benefit.color,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}>
                                    {benefit.icon}
                                </span>
                                {benefit.text}
                            </motion.div>
                        ))}
                    </div>

                    {/* AI Features Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '16px',
                    }}>
                        {features.map((feat, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -4, boxShadow: `0 12px 35px ${feat.color}20` }}
                                style={{
                                    background: colors.surfaceAlt,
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
                </motion.div>

                {/* ========== FAQ ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '28px',
                        padding: '40px 32px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '40px',
                    }}
                >
                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <h2 style={{
                            fontSize: '28px',
                            fontWeight: 800,
                            color: colors.text,
                            marginBottom: '12px',
                        }}>
                            Frequently Asked Questions
                        </h2>
                        <p style={{
                            fontSize: '16px',
                            color: colors.textSecondary,
                        }}>
                            Everything you need to know about ITS
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '800px', margin: '0 auto' }}>
                        {faqs.map((faq, i) => (
                            <div key={i} style={{
                                border: `1px solid ${colors.border}`,
                                borderRadius: '14px',
                                overflow: 'hidden',
                            }}>
                                <button
                                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                    style={{
                                        width: '100%',
                                        padding: '16px 20px',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        background: openFaq === i ? colors.surfaceAlt : colors.surface,
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontFamily: "'Inter', sans-serif",
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        color: colors.text,
                                        transition: 'all 0.3s ease',
                                    }}
                                >
                                    {faq.q}
                                    <FiChevronDown
                                        size={18}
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
                                            padding: '0 20px 16px',
                                            fontSize: '14px',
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

                {/* ========== CTA ========== */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    style={{
                        background: 'linear-gradient(135deg, #1E3A5F, #2563EB 40%, #0D9488 80%, #7C3AED)',
                        borderRadius: '28px',
                        padding: '48px 32px',
                        textAlign: 'center',
                        position: 'relative',
                        overflow: 'hidden',
                    }}
                >
                    <div style={{
                        position: 'absolute',
                        top: '-80px',
                        right: '-80px',
                        width: '300px',
                        height: '300px',
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.05)',
                        pointerEvents: 'none',
                    }} />

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#FFFFFF', marginBottom: '12px' }}>
                            Ready to Start Learning?
                        </h2>
                        <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.8)', marginBottom: '28px', maxWidth: '600px', margin: '0 auto 28px' }}>
                            Join ITS today and experience the future of AI-powered C++ learning
                        </p>
                        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <motion.button
                                whileHover={{ scale: 1.05, boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/quiz')}
                                style={{
                                    padding: '15px 36px',
                                    background: '#FFFFFF',
                                    color: '#2563EB',
                                    border: 'none',
                                    borderRadius: '14px',
                                    fontSize: '16px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                                }}
                            >
                                <FiZap size={20} /> Start Learning
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/dashboard')}
                                style={{
                                    padding: '15px 36px',
                                    background: 'rgba(255,255,255,0.1)',
                                    color: '#FFFFFF',
                                    border: '1.5px solid rgba(255,255,255,0.25)',
                                    borderRadius: '14px',
                                    fontSize: '16px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                }}
                            >
                                <FiArrowRight size={20} /> Go to Dashboard
                            </motion.button>
                        </div>
                    </div>
                </motion.div>

                {/* ========== FOOTER ========== */}
                <div style={{
                    background: colors.footerBg,
                    borderRadius: '28px',
                    padding: '40px 32px',
                    color: '#F1F5F9',
                    marginTop: '40px',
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
                            gap: '32px'
                        }}>
                            <div>
                                <MainLogo width={220} height={45} />
                                <p style={{ fontSize: '13px', color: '#94A3B8', marginTop: '14px', lineHeight: 1.7 }}>
                                    AI‑powered adaptive learning for C++ programming with intelligent quizzes,
                                    real‑time explanations, and personalized recommendations.
                                </p>
                            </div>
                            <div>
                                <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', color: '#FFFFFF' }}>
                                    Quick Links
                                </h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {[
                                        { label: 'Dashboard', onClick: () => navigate('/dashboard') },
                                        { label: 'Start Quiz', onClick: () => navigate('/quiz') },
                                        { label: 'Progress', onClick: () => navigate('/progress') },
                                        { label: 'About', onClick: () => navigate('/about') }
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
                                            {link.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', color: '#FFFFFF' }}>
                                    Contact
                                </h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <p style={{ fontSize: '13px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiMail size={14} /> its.support@example.com
                                    </p>
                                    <p style={{ fontSize: '13px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiPhone size={14} /> 03296824960
                                    </p>
                                    <p style={{ fontSize: '13px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiGlobe size={14} /> Pakistan
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div style={{
                            borderTop: '1px solid rgba(255,255,255,0.08)',
                            marginTop: '24px',
                            paddingTop: '16px',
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

export default About;