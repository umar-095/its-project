import React from 'react';
import { useTheme } from '../context/ThemeContext';

const MainLogo = ({ width = 300, height = 60 }) => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const angles = [0, 45, 90, 135, 180, 225, 270, 315];

    const colors = {
        text: isDark ? '#F1F5F9' : '#121e56',
        subtext: isDark ? '#94A3B8' : '#64748B',
    };

    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 380 95"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ overflow: 'visible' }}
        >
            <defs>
                <radialGradient id="centralSphere" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="20%" stopColor="#7beeff" />
                    <stop offset="50%" stopColor="#226ce0" />
                    <stop offset="85%" stopColor="#102d82" />
                    <stop offset="100%" stopColor="#08184d" />
                </radialGradient>
                <linearGradient id="cyanRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00f0ff" />
                    <stop offset="100%" stopColor="#00a8ff" />
                </linearGradient>
                <filter id="coreGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>

            {/* === LOGO ICON === */}
            <g transform="translate(46, 44) scale(0.26)">
                
                {/* Constellation Mesh */}
                <g stroke="#00c8e6" strokeWidth="2" strokeOpacity="0.85" fill="none">
                    {angles.map((angle, index) => {
                        const nextAngle = angles[(index + 1) % angles.length];
                        const skipAngle = angles[(index + 2) % angles.length];
                        const rad1 = (angle * Math.PI) / 180;
                        const rad2 = (nextAngle * Math.PI) / 180;
                        const rad3 = (skipAngle * Math.PI) / 180;
                        const x1 = 180 * Math.cos(rad1);
                        const y1 = 180 * Math.sin(rad1);
                        const x2 = 180 * Math.cos(rad2);
                        const y2 = 180 * Math.sin(rad2);
                        const xInner = 120 * Math.cos(rad1);
                        const yInner = 120 * Math.sin(rad1);
                        const xSkip = 180 * Math.cos(rad3);
                        const ySkip = 180 * Math.sin(rad3);
                        return (
                            <g key={angle}>
                                <line x1={x1} y1={y1} x2={x2} y2={y2} />
                                <line x1={x1} y1={y1} x2={xSkip} y2={ySkip} />
                                <line x1={x1} y1={y1} x2={xInner} y2={yInner} />
                            </g>
                        );
                    })}
                    {angles.map((angle) => {
                        const rad = (angle * Math.PI) / 180;
                        const xOuter = 180 * Math.cos(rad);
                        const yOuter = 180 * Math.sin(rad);
                        const xMid = 145 * Math.cos(rad + Math.PI / 8);
                        const yMid = 145 * Math.sin(rad + Math.PI / 8);
                        return (
                            <g key={`nodes-${angle}`}>
                                <circle cx={xOuter} cy={yOuter} r="7" fill="#00d4ed" stroke="#ffffff" strokeWidth="1.5" />
                                <circle cx={xMid} cy={yMid} r="5" fill="#00b4d8" stroke="none" />
                            </g>
                        );
                    })}
                </g>

                {/* Orbital Loops */}
                <g fill="none" stroke="#2575fc" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
                    <ellipse cx="0" cy="0" rx="215" ry="85" transform="rotate(0)" />
                    <ellipse cx="0" cy="0" rx="215" ry="85" transform="rotate(45)" />
                    <ellipse cx="0" cy="0" rx="215" ry="85" transform="rotate(90)" />
                    <ellipse cx="0" cy="0" rx="215" ry="85" transform="rotate(135)" />
                </g>

                {/* Cyan Inner Ring */}
                <circle cx="0" cy="0" r="102" fill="none" stroke="url(#cyanRingGrad)" strokeWidth="5" />
                <circle cx="0" cy="0" r="95" fill="none" stroke="#ffffff" strokeWidth="2.5" />

                {/* Central Blue Sphere */}
                <circle cx="0" cy="0" r="90" fill="url(#centralSphere)" filter="url(#coreGlow)" />

                {/* Synapse Lines */}
                <g stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.8" fill="none">
                    {angles.map((angle) => {
                        const rad = (angle * Math.PI) / 180;
                        const x1 = 20 * Math.cos(rad);
                        const y1 = 20 * Math.sin(rad);
                        const x2 = 65 * Math.cos(rad);
                        const y2 = 65 * Math.sin(rad);
                        const xBranch = 45 * Math.cos(rad + 0.2);
                        const yBranch = 45 * Math.sin(rad + 0.2);
                        return (
                            <g key={`synapse-${angle}`}>
                                <line x1={x1} y1={y1} x2={x2} y2={y2} />
                                <line x1={x1} y1={y1} x2={xBranch} y2={yBranch} />
                                <circle cx={x2} cy={y2} r="3" fill="#ffffff" />
                                <circle cx={xBranch} cy={yBranch} r="2" fill="#7beeff" />
                            </g>
                        );
                    })}
                    <circle cx="0" cy="0" r="8" fill="#ffffff" filter="url(#coreGlow)" />
                </g>
            </g>

            {/* === TEXT === */}
            <g transform="translate(110, 26)">
                <text
                    x="0" y="0"
                    fontFamily="'Inter', 'Segoe UI', Arial, sans-serif"
                    fontSize="12"
                    fontWeight="800"
                    letterSpacing="2.5"
                    fill="#00d8ff"
                >
                    INTELLIGENT TUTORING SYSTEM
                </text>
                <text
                    x="0" y="20"
                    fontFamily="'Inter', 'Segoe UI', Arial, sans-serif"
                    fontSize="14"
                    fontWeight="900"
                    letterSpacing="2"
                    fill="#00d8ff"
                >
                    LIKE SYNTHESIS
                </text>
            </g>
        </svg>
    );
};

export default MainLogo;