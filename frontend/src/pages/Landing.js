import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiZap, FiPlay, FiTrendingUp, FiAward, FiTarget,
    FiBarChart2, FiBookOpen, FiCpu, FiStar, FiUsers,
    FiCheckCircle, FiArrowRight, FiClock, FiCode,
    FiMonitor, FiGlobe, FiShield, FiLayers, FiUser
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { preloadRoute } from '../utils/routeLoaders';

const Landing = () => {
    const navigate = useNavigate();
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [particles, setParticles] = useState([]);
    const [typingText, setTypingText] = useState('');
    const [typingComplete, setTypingComplete] = useState(false);
    const canvasRef = useRef(null);

    const colors = {
        bg: isDark ? '#0A0F1E' : '#FFFFFF',
        text: isDark ? '#FFFFFF' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
    };

    // Typing animation
    useEffect(() => {
        const text = 'Master C++ With AI-Powered Tutoring';
        let index = 0;
        const interval = setInterval(() => {
            if (index <= text.length) {
                setTypingText(text.slice(0, index));
                index++;
            } else {
                clearInterval(interval);
                setTypingComplete(true);
            }
        }, 80);
        return () => clearInterval(interval);
    }, []);

    // Particles
    useEffect(() => {
        const newParticles = Array.from({ length: 28 }, () => ({
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: Math.random() * 3 + 1,
            speedX: (Math.random() - 0.5) * 0.3,
            speedY: (Math.random() - 0.5) * 0.3,
            opacity: Math.random() * 0.5 + 0.2,
        }));
        setParticles(newParticles);
    }, []);

    // Aurora effect canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        let width = window.innerWidth;
        let height = window.innerHeight;
        let time = 0;
        let lastDrawTime = 0;

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        };
        window.addEventListener('resize', resize);
        resize();

        const drawAurora = () => {
            ctx.clearRect(0, 0, width, height);
            time += 0.005;

            const colors = [
                [59, 130, 246, 0.15],
                [13, 148, 136, 0.12],
                [124, 58, 237, 0.10],
                [236, 72, 153, 0.08],
            ];

            colors.forEach(([r, g, b, baseAlpha], index) => {
                ctx.beginPath();
                const offset = index * 0.3;
                for (let x = 0; x <= width; x += 4) {
                    const y = height * 0.3 + 
                        Math.sin(x * 0.008 + time + offset) * 60 +
                        Math.sin(x * 0.015 + time * 0.7 + offset * 1.2) * 40 +
                        Math.sin(x * 0.005 + time * 0.4 + offset * 0.8) * 80;
                    
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                const gradient = ctx.createRadialGradient(
                    width * 0.5, height * 0.3, 0,
                    width * 0.5, height * 0.3, width * 0.6
                );
                gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${baseAlpha * 1.5})`);
                gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
                ctx.strokeStyle = gradient;
                ctx.lineWidth = 80;
                ctx.stroke();
            });
        };

        let animationId;
        const animate = (timestamp) => {
            if (document.visibilityState === 'visible' && timestamp - lastDrawTime >= 1000 / 30) {
                drawAurora();
                lastDrawTime = timestamp;
            }
            animationId = requestAnimationFrame(animate);
        };
        animate();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationId);
        };
    }, []);

    const features = [
        { icon: <FiCpu size={24} />, title: 'AI Synthesis Clone™', desc: 'Personalized explanations in real-time', color: '#2563EB' },
        { icon: <FiTarget size={24} />, title: 'Adaptive Learning', desc: 'Difficulty adjusts to your level', color: '#0D9488' },
        { icon: <FiBarChart2 size={24} />, title: 'Smart Analytics', desc: 'Track your progress visually', color: '#7C3AED' },
        { icon: <FiAward size={24} />, title: 'Gamification', desc: 'Earn XP, badges & achievements', color: '#D97706' },
        { icon: <FiCode size={24} />, title: 'Code Practice', desc: 'Hands-on coding problems', color: '#EC4899' },
        { icon: <FiShield size={24} />, title: 'Secure Learning', desc: 'Your data is always protected', color: '#059669' },
    ];

    const roadmap = [
        { step: '01', title: 'Take Quiz', desc: 'Start with adaptive quiz', color: '#2563EB' },
        { step: '02', title: 'Get Level', desc: 'Learn your skill level', color: '#0D9488' },
        { step: '03', title: 'AI Explains', desc: 'Personalized guidance', color: '#7C3AED' },
        { step: '04', title: 'Master & Earn', desc: 'Earn badges & XP', color: '#D97706' },
    ];

    return (
        <div style={{ minHeight: '100vh', background: colors.bg, position: 'relative', overflow: 'hidden' }}>
            
            {/* Aurora Canvas */}
            <canvas ref={canvasRef} style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 0,
                opacity: isDark ? 0.7 : 0.5,
            }} />

            {/* Particles */}
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}>
                {particles.map((p, i) => (
                    <motion.div
                        key={i}
                        style={{
                            position: 'absolute',
                            left: `${p.x}%`,
                            top: `${p.y}%`,
                            width: p.size,
                            height: p.size,
                            borderRadius: '50%',
                            background: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(37,99,235,0.3)',
                            opacity: p.opacity,
                        }}
                        animate={{
                            x: [`${p.x}%`, `${p.x + p.speedX * 10}%`, `${p.x}%`],
                            y: [`${p.y}%`, `${p.y + p.speedY * 10}%`, `${p.y}%`],
                        }}
                        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    />
                ))}
            </div>

            {/* Content */}
            <div style={{ position: 'relative', zIndex: 2, padding: '40px 24px' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

                    {/* Navbar inside Landing */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 0 40px',
                            flexWrap: 'wrap',
                            gap: '16px',
                        }}
                    >
                        <div style={{ fontSize: '20px', fontWeight: 700, color: colors.text }}>
                            
                            <span style={{ color: '#2563EB', fontSize: '20px', fontWeight: 800, marginLeft: '8px' }}>Intelligent Tutoring System</span>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <button
                                onClick={() => navigate('/login')}
                                onMouseEnter={() => preloadRoute('/login')}
                                onFocus={() => preloadRoute('/login')}
                                onTouchStart={() => preloadRoute('/login')}
                                style={{
                                    padding: '10px 24px',
                                    background: 'transparent',
                                    color: colors.text,
                                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)'}`,
                                    borderRadius: '10px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                }}
                            >
                                Log In
                            </button>
                            <button
                                onClick={() => navigate('/register')}
                                onMouseEnter={() => preloadRoute('/register')}
                                onFocus={() => preloadRoute('/register')}
                                onTouchStart={() => preloadRoute('/register')}
                                style={{
                                    padding: '10px 24px',
                                    background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '10px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    boxShadow: '0 4px 15px rgba(37,99,235,0.25)',
                                }}
                            >
                                Get Started
                            </button>
                        </div>
                    </motion.div>

                    {/* Hero Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, type: 'spring' }}
                        style={{ textAlign: 'center', padding: '20px 0 40px' }}
                    >
                        {/* AI Avatar Badge */}
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 20px 8px 12px',
                                borderRadius: '30px',
                                background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(37,99,235,0.08)',
                                border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(37,99,235,0.15)'}`,
                                marginBottom: '30px',
                            }}
                        >
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '16px',
                            }}>
                                🤖
                            </div>
                            <span style={{ fontSize: '13px', color: colors.textSecondary, fontWeight: 500 }}>
                                AI-Powered Learning
                            </span>
                            <span style={{
                                padding: '2px 12px',
                                borderRadius: '12px',
                                background: '#059669',
                                color: '#fff',
                                fontSize: '10px',
                                fontWeight: 700,
                            }}>
                                NEW
                            </span>
                        </motion.div>

                        {/* Typing Animation Heading */}
                        <h1 style={{
                            fontSize: 'clamp(36px, 6vw, 64px)',
                            fontWeight: 900,
                            color: colors.text,
                            letterSpacing: '-1px',
                            lineHeight: 1.1,
                            marginBottom: '20px',
                        }}>
                            <span style={{ display: 'block' }}>
                                {typingText}
                                {!typingComplete && (
                                    <span style={{
                                        display: 'inline-block',
                                        width: '3px',
                                        height: '1em',
                                        background: '#2563EB',
                                        marginLeft: '4px',
                                        animation: 'blink 0.8s ease-in-out infinite',
                                    }} />
                                )}
                            </span>
                        </h1>

                        <style>{`
                            @keyframes blink {
                                0%, 100% { opacity: 1; }
                                50% { opacity: 0; }
                            }
                        `}</style>

                        <p style={{
                            fontSize: 'clamp(16px, 1.5vw, 20px)',
                            color: colors.textSecondary,
                            maxWidth: '600px',
                            margin: '0 auto 30px',
                            lineHeight: 1.7,
                        }}>
                            Adaptive quizzes, real‑time AI explanations, gamification, and analytics — 
                            all in one intelligent learning ecosystem.
                        </p>

                        {/* CTA Buttons */}
                        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <motion.button
                                whileHover={{ scale: 1.05, boxShadow: '0 20px 50px rgba(37,99,235,0.3)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/register')}
                                onMouseEnter={() => preloadRoute('/register')}
                                onFocus={() => preloadRoute('/register')}
                                onTouchStart={() => preloadRoute('/register')}
                                style={{
                                    padding: '16px 40px',
                                    background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '16px',
                                    fontSize: '16px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    boxShadow: '0 8px 30px rgba(37,99,235,0.25)',
                                }}
                            >
                                <FiZap size={20} /> Get Started Free
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                                style={{
                                    padding: '16px 40px',
                                    background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                                    color: colors.text,
                                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)'}`,
                                    borderRadius: '16px',
                                    fontSize: '16px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                }}
                            >
                                <FiPlay size={20} /> See How It Works
                            </motion.button>
                        </div>
                    </motion.div>

                    {/* Features */}
                    <div id="features">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            style={{ textAlign: 'center', marginBottom: '40px' }}
                        >
                            <span style={{
                                display: 'inline-block',
                                padding: '6px 18px',
                                borderRadius: '20px',
                                fontSize: '12px',
                                fontWeight: 600,
                                background: isDark ? 'rgba(37,99,235,0.2)' : '#EFF6FF',
                                color: '#2563EB',
                                marginBottom: '12px',
                            }}>
                                Features
                            </span>
                            <h2 style={{ fontSize: '32px', fontWeight: 800, color: colors.text, marginBottom: '10px' }}>
                                Everything You Need to Master C++
                            </h2>
                            <p style={{ fontSize: '16px', color: colors.textSecondary, maxWidth: '550px', margin: '0 auto' }}>
                                AI-powered tools designed to make learning efficient, engaging, and effective.
                            </p>
                        </motion.div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                            gap: '20px',
                            marginBottom: '60px',
                        }}>
                            {features.map((feat, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 * i + 0.5 }}
                                    whileHover={{ y: -6, boxShadow: `0 12px 40px ${feat.color}15` }}
                                    style={{
                                        background: isDark ? 'rgba(255,255,255,0.03)' : '#FFFFFF',
                                        borderRadius: '20px',
                                        padding: '28px 24px',
                                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : '#E2E8F0'}`,
                                        transition: 'all 0.3s ease',
                                    }}
                                >
                                    <div style={{
                                        width: '52px',
                                        height: '52px',
                                        borderRadius: '14px',
                                        background: `${feat.color}12`,
                                        color: feat.color,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginBottom: '16px',
                                    }}>
                                        {feat.icon}
                                    </div>
                                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.text, marginBottom: '6px' }}>
                                        {feat.title}
                                    </h3>
                                    <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: 1.6 }}>
                                        {feat.desc}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Roadmap */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        style={{
                            background: isDark ? 'rgba(255,255,255,0.02)' : '#F8FAFC',
                            borderRadius: '24px',
                            padding: '40px 32px',
                            border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : '#E2E8F0'}`,
                            marginBottom: '40px',
                            textAlign: 'center',
                        }}
                    >
                        <span style={{
                            display: 'inline-block',
                            padding: '6px 18px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: 600,
                            background: isDark ? 'rgba(13,148,136,0.2)' : '#F0FDFA',
                            color: '#0D9488',
                            marginBottom: '16px',
                        }}>
                            🚀 Your Learning Journey
                        </span>
                        <h2 style={{ fontSize: '28px', fontWeight: 800, color: colors.text, marginBottom: '12px' }}>
                            How ITS Works
                        </h2>
                        <p style={{ fontSize: '15px', color: colors.textSecondary, marginBottom: '32px' }}>
                            Four simple steps to master C++ with AI-powered guidance
                        </p>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                            gap: '20px',
                        }}>
                            {roadmap.map((step, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ y: -4 }}
                                    style={{
                                        background: isDark ? 'rgba(255,255,255,0.03)' : '#FFFFFF',
                                        borderRadius: '16px',
                                        padding: '24px 20px',
                                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : '#E2E8F0'}`,
                                    }}
                                >
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '50%',
                                        background: `${step.color}15`,
                                        color: step.color,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '20px',
                                        fontWeight: 700,
                                        margin: '0 auto 12px',
                                    }}>
                                        {step.step}
                                    </div>
                                    <h4 style={{ fontSize: '16px', fontWeight: 700, color: colors.text }}>{step.title}</h4>
                                    <p style={{ fontSize: '13px', color: colors.textSecondary }}>{step.desc}</p>
                                </motion.div>
                            ))}
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/register')}
                            onMouseEnter={() => preloadRoute('/register')}
                            onFocus={() => preloadRoute('/register')}
                            onTouchStart={() => preloadRoute('/register')}
                            style={{
                                marginTop: '32px',
                                padding: '14px 36px',
                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '14px',
                                fontSize: '16px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '10px',
                                boxShadow: '0 8px 30px rgba(37,99,235,0.25)',
                            }}
                        >
                            <FiArrowRight size={18} /> Start Learning Now
                        </motion.button>
                    </motion.div>

                </div>
            </div>
        </div>
    );
};

export default Landing;