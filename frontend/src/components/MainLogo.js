import React from 'react';
import { useTheme } from '../context/ThemeContext';

const MainLogo = ({ width = 320, height = 90 }) => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 340 110"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <linearGradient id="blueHexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1E40AF" />
                    <stop offset="50%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#3B82F6" />
                </linearGradient>
                <linearGradient id="cyanTrack" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#06B6D4" />
                    <stop offset="50%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#0891B2" />
                </linearGradient>
                <linearGradient id="brainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#06B6D4" />
                    <stop offset="40%" stopColor="#2563EB" />
                    <stop offset="70%" stopColor="#1E40AF" />
                    <stop offset="100%" stopColor="#0D9488" />
                </linearGradient>
                <filter id="softGlow">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
            </defs>

            <g transform="translate(65, 45) scale(1.15)">
                
                {/* OUTER HEXAGON */}
                <polygon
                    points="0,-48 42,-24 42,24 0,48 -42,24 -42,-24"
                    fill="none"
                    stroke="url(#blueHexGrad)"
                    strokeWidth="5"
                    strokeLinejoin="round"
                />
                <polygon
                    points="0,-44 39,-22 39,22 0,44 -39,22 -39,-22"
                    fill="none"
                    stroke="#93C5FD"
                    strokeWidth="1"
                    strokeLinejoin="round"
                    opacity="0.4"
                />
                <polygon
                    points="0,-40 36,-20 36,20 0,40 -36,20 -36,-20"
                    fill="none"
                    stroke="url(#cyanTrack)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    filter="url(#softGlow)"
                    opacity="0.9"
                />

                {/* TOP DIAMOND */}
                <g transform="translate(0, -48)">
                    <polygon points="0,-14 5,0 0,5 -5,0" fill="url(#blueHexGrad)" stroke="#93C5FD" strokeWidth="1.2" filter="url(#softGlow)" />
                    <polygon points="0,-14 2.5,0 0,5" fill="rgba(255,255,255,0.25)" />
                    <polygon points="0,-14 -2.5,0 0,5" fill="rgba(37,99,235,0.3)" />
                </g>

                {/* BOTTOM CHEVRON */}
                <g transform="translate(0, 48)">
                    <line x1="0" y1="0" x2="-10" y2="8" stroke="url(#blueHexGrad)" strokeWidth="4" strokeLinecap="round" />
                    <line x1="0" y1="0" x2="-10" y2="8" stroke="url(#cyanTrack)" strokeWidth="2" strokeLinecap="round" filter="url(#softGlow)" />
                    <line x1="0" y1="0" x2="10" y2="8" stroke="url(#blueHexGrad)" strokeWidth="4" strokeLinecap="round" />
                    <line x1="0" y1="0" x2="10" y2="8" stroke="url(#cyanTrack)" strokeWidth="2" strokeLinecap="round" filter="url(#softGlow)" />
                </g>

                {/* LEFT DIAMOND */}
                <g transform="translate(-42, 0)">
                    <polygon points="0,-8 5,0 0,8 -5,0" fill="url(#blueHexGrad)" stroke="#93C5FD" strokeWidth="1.2" filter="url(#softGlow)" />
                    <polygon points="0,-8 2.5,0 0,8" fill="rgba(255,255,255,0.2)" />
                    <polygon points="0,-8 -2.5,0 0,8" fill="rgba(37,99,235,0.25)" />
                </g>

                {/* RIGHT DIAMOND */}
                <g transform="translate(42, 0)">
                    <polygon points="0,-8 5,0 0,8 -5,0" fill="url(#blueHexGrad)" stroke="#93C5FD" strokeWidth="1.2" filter="url(#softGlow)" />
                    <polygon points="0,-8 2.5,0 0,8" fill="rgba(255,255,255,0.2)" />
                    <polygon points="0,-8 -2.5,0 0,8" fill="rgba(37,99,235,0.25)" />
                </g>

                {/* PURE STANDALONE BRAIN – TWO SEPARATE HEMISPHERES – NO HEART SHAPE */}
                <g filter="url(#softGlow)">
                    {/* LEFT HEMISPHERE */}
                    <path
                        d="M-1 -18 C-7 -18, -13 -10, -11 -2 C-10 4, -9 9, -6 13 C-4 14, -2 15, 0 14"
                        fill="rgba(6,182,212,0.08)"
                        stroke="url(#brainGrad)"
                        strokeWidth="3"
                        strokeLinejoin="round"
                    />
                    {/* RIGHT HEMISPHERE */}
                    <path
                        d="M1 -18 C7 -18, 13 -10, 11 -2 C10 4, 9 9, 6 13 C4 14, 2 15, 0 14"
                        fill="rgba(6,182,212,0.08)"
                        stroke="url(#brainGrad)"
                        strokeWidth="3"
                        strokeLinejoin="round"
                    />

                    {/* Central fissure */}
                    <path d="M0 -18 C0 -6, 1 3, 0 10 C-1 12, 0 13, 0 14" fill="none" stroke="url(#brainGrad)" strokeWidth="2.5" opacity="0.7" />

                    {/* Left gyri */}
                    <path d="M-4 -14 Q-2 -16, -1 -12" fill="none" stroke="#06B6D4" strokeWidth="1.3" opacity="0.6" />
                    <path d="M-7 -6 Q-3 -4, -1 -8" fill="none" stroke="#06B6D4" strokeWidth="1.3" opacity="0.6" />
                    <path d="M-6 2 Q-3 4, -1 0" fill="none" stroke="#06B6D4" strokeWidth="1.3" opacity="0.6" />
                    <path d="M-5 8 Q-3 10, -1 6" fill="none" stroke="#06B6D4" strokeWidth="1.3" opacity="0.6" />

                    {/* Right gyri */}
                    <path d="M4 -14 Q2 -16, 1 -12" fill="none" stroke="#06B6D4" strokeWidth="1.3" opacity="0.6" />
                    <path d="M7 -6 Q3 -4, 1 -8" fill="none" stroke="#06B6D4" strokeWidth="1.3" opacity="0.6" />
                    <path d="M6 2 Q3 4, 1 0" fill="none" stroke="#06B6D4" strokeWidth="1.3" opacity="0.6" />
                    <path d="M5 8 Q3 10, 1 6" fill="none" stroke="#06B6D4" strokeWidth="1.3" opacity="0.6" />

                    {/* Brain stem */}
                    <path d="M-2 13 C-2 16, -1 18, 0 19 C1 18, 2 16, 2 13" fill="none" stroke="url(#brainGrad)" strokeWidth="2.2" opacity="0.55" />

                    {/* Cerebellum */}
                    <path d="M-3 10 C-2 12, -1 13, 0 14 C1 13, 2 12, 3 10" fill="none" stroke="url(#cyanTrack)" strokeWidth="2" opacity="0.55" />

                    {/* Neural nodes */}
                    <circle cx="-4" cy="-14" r="2" fill="#06B6D4" filter="url(#softGlow)" />
                    <circle cx="4" cy="-14" r="2" fill="#06B6D4" filter="url(#softGlow)" />
                    <circle cx="0" cy="-8" r="2.3" fill="#0D9488" filter="url(#softGlow)" />
                    <circle cx="-7" cy="-6" r="1.7" fill="#06B6D4" filter="url(#softGlow)" />
                    <circle cx="7" cy="-6" r="1.7" fill="#06B6D4" filter="url(#softGlow)" />
                    <circle cx="-6" cy="2" r="1.7" fill="#06B6D4" filter="url(#softGlow)" />
                    <circle cx="6" cy="2" r="1.7" fill="#06B6D4" filter="url(#softGlow)" />
                    <circle cx="0" cy="3" r="2.3" fill="#0D9488" filter="url(#softGlow)" />
                    <circle cx="-5" cy="8" r="1.7" fill="#06B6D4" filter="url(#softGlow)" />
                    <circle cx="5" cy="8" r="1.7" fill="#06B6D4" filter="url(#softGlow)" />
                    <circle cx="0" cy="12" r="2" fill="#0D9488" filter="url(#softGlow)" />
                </g>

                {/* ORBIT RINGS */}
                <ellipse cx="0" cy="0" rx="40" ry="12" fill="none" stroke="#06B6D4" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.5" filter="url(#softGlow)" transform="rotate(45)" />
                <ellipse cx="0" cy="0" rx="40" ry="12" fill="none" stroke="#2563EB" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.5" filter="url(#softGlow)" transform="rotate(-45)" />
            </g>

            {/* TEXT */}
            <g transform="translate(135, 42)">
                <text x="0" y="0" fontFamily="'Inter', 'Segoe UI', Arial, sans-serif" fontSize="8.5" fontWeight="600" letterSpacing="3" fill={isDark ? '#94A3B8' : '#1E3A5F'}>
                    INTELLIGENT TUTORING SYSTEM
                </text>
                <text x="0" y="18" fontFamily="'Inter', 'Segoe UI', Arial, sans-serif" fontSize="14" fontWeight="900" letterSpacing="2" fill="url(#cyanTrack)" filter="url(#softGlow)">
                    LIKE SYNTHESIS
                </text>
            </g>
        </svg>
    );
};

export default MainLogo;