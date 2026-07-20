import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const Logo = ({ width = 200, height = 60, showText = true }) => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    // Theme‑aware colors
    const colors = {
        primary: isDark ? '#60A5FA' : '#2563EB',
        secondary: isDark ? '#38BDF8' : '#0D9488',
        gold: '#D97706',
        text: isDark ? '#F1F5F9' : '#1E3A5F',
        subtext: isDark ? '#94A3B8' : '#64748B',
        darkBg: '#1E3A5F',
    };

    const gradientId = `logoGrad-${theme}`;
    const goldId = `goldGrad-${theme}`;

    return (
        <motion.svg
            width={width}
            height={height}
            viewBox={showText ? "0 0 230 60" : "0 0 56 56"}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <defs>
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={colors.darkBg} />
                    <stop offset="50%" stopColor={colors.primary} />
                    <stop offset="100%" stopColor={colors.secondary} />
                </linearGradient>
                <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#B45309" />
                    <stop offset="50%" stopColor={colors.gold} />
                    <stop offset="100%" stopColor="#FDE68A" />
                </linearGradient>
            </defs>

            {/* === ICON: Brain + Book === */}
            <g transform={showText ? "translate(4, 4)" : "translate(2, 2)"}>
                
                {/* Book - Left Page */}
                <path
                    d="M4 22 L26 25 L26 48 L4 44 Z"
                    fill={isDark ? '#1E293B' : '#FFFFFF'}
                    stroke={`url(#${gradientId})`}
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                />
                
                {/* Book - Right Page */}
                <path
                    d="M26 25 L48 22 L48 44 L26 48 Z"
                    fill={isDark ? '#1E293B' : '#FFFFFF'}
                    stroke={`url(#${gradientId})`}
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                />

                {/* Book Spine */}
                <line x1="26" y1="25" x2="26" y2="48" stroke={`url(#${gradientId})`} strokeWidth="2.8" strokeLinecap="round" />

                {/* Left Page Lines */}
                <line x1="8" y1="30" x2="22" y2="31" stroke={`url(#${gradientId})`} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
                <line x1="7" y1="36" x2="22" y2="36.5" stroke={`url(#${gradientId})`} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
                <line x1="7" y1="42" x2="22" y2="42" stroke={`url(#${gradientId})`} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />

                {/* Right Page Lines */}
                <line x1="30" y1="31" x2="45" y2="30" stroke={`url(#${gradientId})`} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
                <line x1="30" y1="36.5" x2="46" y2="36" stroke={`url(#${gradientId})`} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
                <line x1="30" y1="42" x2="45" y2="42" stroke={`url(#${gradientId})`} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />

                {/* Brain - Left Hemisphere */}
                <path
                    d="M8 14 C6 3, 26 1, 26 7 C26 13, 18 11, 17 15 C16 19, 22 20, 18 22"
                    fill="none"
                    stroke={`url(#${gradientId})`}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                {/* Brain - Right Hemisphere */}
                <path
                    d="M44 14 C46 3, 26 1, 26 7 C26 13, 34 11, 35 15 C36 19, 30 20, 34 22"
                    fill="none"
                    stroke={`url(#${gradientId})`}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                {/* Neural Nodes - Gold Pulsing */}
                <motion.circle cx="18" cy="7" r="2.5" fill={`url(#${goldId})`}
                    animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.3, 1] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} />
                <motion.circle cx="26" cy="4" r="3" fill={`url(#${goldId})`}
                    animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.4, 1] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }} />
                <motion.circle cx="34" cy="7" r="2.5" fill={`url(#${goldId})`}
                    animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.3, 1] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }} />
                <motion.circle cx="26" cy="15" r="2.2" fill={`url(#${goldId})`}
                    animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.2, 1] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }} />

                {/* Neural Network Lines */}
                <line x1="18" y1="7" x2="26" y2="4" stroke={`url(#${goldId})`} strokeWidth="1.2" opacity="0.7" />
                <line x1="34" y1="7" x2="26" y2="4" stroke={`url(#${goldId})`} strokeWidth="1.2" opacity="0.7" />
                <line x1="18" y1="7" x2="26" y2="15" stroke={`url(#${goldId})`} strokeWidth="1.2" opacity="0.7" />
                <line x1="34" y1="7" x2="26" y2="15" stroke={`url(#${goldId})`} strokeWidth="1.2" opacity="0.7" />
            </g>

            {/* === WORDMARK === */}
            {showText && (
                <g transform="translate(60, 8)">
                    <text
                        x="0" y="34"
                        fontFamily="'Inter', 'Poppins', 'Segoe UI', sans-serif"
                        fontSize="30"
                        fontWeight="900"
                        letterSpacing="5"
                        fill={`url(#${gradientId})`}
                    >
                        ITS
                    </text>
                    <text
                        x="0" y="46"
                        fontFamily="'Inter', 'Poppins', sans-serif"
                        fontSize="7.5"
                        fontWeight="600"
                        letterSpacing="3"
                        fill={colors.subtext}
                    >
                        INTELLIGENT TUTORING SYSTEM
                    </text>
                </g>
            )}
        </motion.svg>
    );
};

export default Logo;