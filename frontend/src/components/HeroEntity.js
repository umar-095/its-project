import React from 'react';
import { motion } from 'framer-motion';

const HeroEntity = ({ size = 700 }) => {
    return (
        <motion.svg
            width={size}
            height={size * 0.6}
            viewBox="0 0 800 460"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, type: 'spring' }}
        >
            <defs>
                <linearGradient id="gearGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#9be2ff" />
                    <stop offset="40%" stopColor="#2ca5d8" />
                    <stop offset="80%" stopColor="#0b5880" />
                    <stop offset="100%" stopColor="#04273b" />
                </linearGradient>
                <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#00c3ff" />
                    <stop offset="50%" stopColor="#0077b6" />
                    <stop offset="100%" stopColor="#002b49" />
                </linearGradient>
                <linearGradient id="shieldBorder" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#e0f7ff" />
                    <stop offset="50%" stopColor="#00a8e8" />
                    <stop offset="100%" stopColor="#003459" />
                </linearGradient>
                <linearGradient id="purpleHexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f3bfff" />
                    <stop offset="50%" stopColor="#b537f2" />
                    <stop offset="100%" stopColor="#58088a" />
                </linearGradient>
                <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#00f0ff" />
                    <stop offset="30%" stopColor="#00d8ff" />
                    <stop offset="50%" stopColor="#a855f7" />
                    <stop offset="70%" stopColor="#d946ef" />
                    <stop offset="100%" stopColor="#f000ff" />
                </linearGradient>
                <filter id="cyanGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
                <filter id="purpleGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
                <filter id="strongGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="12" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
                <filter id="robotBlink">
                    <feGaussianBlur stdDeviation="15" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>

            {/* Floating Code Snippets */}
            <g fontFamily="monospace" fontWeight="600" fontSize="14" fill="#80e8ff" opacity="0.7">
                <text x="270" y="130">#include</text>
                <text x="265" y="150">&lt;iostream&gt;</text>
                <text x="380" y="95" fill="#c77dff">vector</text>
                <text x="265" y="355" fill="#00f0ff">main()</text>
                <text x="400" y="375" fill="#e0aaff">{"{ }"}</text>
            </g>

            {/* Center Energy Wave */}
            <motion.path d="M 195 230 Q 290 140 385 230 T 575 220 T 655 230" stroke="url(#waveGrad)" strokeWidth="16" opacity="0.18" fill="none" filter="url(#strongGlow)" />
            <motion.path d="M 195 230 Q 290 140 385 230 T 575 220 T 655 230" stroke="url(#waveGrad)" strokeWidth="8" opacity="0.3" fill="none" filter="url(#strongGlow)" />
            <motion.g filter="url(#cyanGlow)" fill="none">
                <motion.path d="M 195 230 Q 290 140 385 230 T 575 220 T 655 230" stroke="url(#waveGrad)" strokeWidth="5" opacity="1"
                    animate={{ strokeDashoffset: [0, -50] }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    strokeDasharray="12 7" strokeLinecap="round" />
                <motion.path d="M 195 248 Q 290 335 385 225 T 575 260 T 655 212" stroke="url(#waveGrad)" strokeWidth="3" opacity="0.8"
                    animate={{ strokeDashoffset: [0, 40] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
                    strokeDasharray="8 6" strokeLinecap="round" />
            </motion.g>

            {/* Energy Particles */}
            <motion.circle r="5.5" fill="#00f0ff" filter="url(#strongGlow)"
                animate={{ cx: [195, 250, 320, 385, 450, 520, 585, 645, 660], cy: [230, 198, 172, 230, 178, 228, 188, 230, 205], opacity: [0, 1, 1, 1, 1, 1, 1, 1, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }} />
            <motion.circle r="4" fill="#d946ef" filter="url(#strongGlow)"
                animate={{ cx: [195, 250, 320, 385, 450, 520, 585, 645, 660], cy: [248, 278, 298, 230, 278, 225, 272, 245, 212], opacity: [0, 1, 1, 1, 1, 1, 1, 1, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'linear', delay: 1.2 }} />

            {/* Binary */}
            <g fontFamily="monospace" fontSize="11" fontWeight="700" fill="#00f0ff" opacity="0.9">
                <motion.text x="305" y="245" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }}>1</motion.text>
                <motion.text x="350" y="218" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}>0</motion.text>
                <motion.text x="410" y="258" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity, delay: 1 }}>1</motion.text>
                <motion.text x="455" y="222" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}>1</motion.text>
                <motion.text x="530" y="250" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity, delay: 0.8 }}>0</motion.text>
                <motion.text x="600" y="228" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity, delay: 1.2 }}>1</motion.text>
            </g>

            {/* LEFT: C++ Gear & Shield */}
            <g transform="translate(165, 220)" filter="url(#cyanGlow)">
                <motion.circle cx="0" cy="0" r="105" fill="none" stroke="#00e1ff" strokeWidth="2" opacity="0.4"
                    animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }} />
                <motion.g fill="url(#gearGrad)" stroke="#003d5b" strokeWidth="2"
                    animate={{ rotate: 360 }} transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}>
                    {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
                        <rect key={angle} x="-13" y="-98" width="26" height="196" rx="5" transform={`rotate(${angle})`} />
                    ))}
                    <circle cx="0" cy="0" r="89" />
                </motion.g>
                <circle cx="0" cy="0" r="75" fill="#021729" stroke="url(#shieldBorder)" strokeWidth="4" />
                <g>
                    <path d="M 0 -60 C 34 -60 54 -54 54 -24 C 54 26 26 48 0 62 C -26 48 -54 26 -54 -24 C -54 -54 -34 -60 0 -60 Z"
                        fill="url(#shieldGrad)" stroke="url(#shieldBorder)" strokeWidth="4" />
                    <text x="-24" y="16" fontFamily="sans-serif" fontWeight="900" fontSize="34" fill="#ffffff">C</text>
                    <text x="9" y="-2" fontFamily="sans-serif" fontWeight="900" fontSize="19" fill="#ffffff">++</text>
                </g>
            </g>

            {/* RIGHT: Robot in Hexagon - BLINKING */}
            <motion.g transform="translate(630, 220)" filter="url(#robotBlink)"
                animate={{ opacity: [0.7, 1, 0.7, 1, 0.7] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
                <motion.polygon points="0,-96 85,-48 85,48 0,96 -85,48 -85,-48" fill="#120224" stroke="url(#purpleHexGrad)" strokeWidth="6" strokeLinejoin="round"
                    animate={{ rotate: [0, -2, 2, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} style={{ transformOrigin: '0px 0px' }} />
                <polygon points="0,-87 75,-43 75,43 0,87 -75,43 -75,-43" fill="#1a0033" stroke="#e066ff" strokeWidth="2.5" strokeLinejoin="round" opacity="0.9" />
                <g transform="translate(0, 3)">
                    <rect x="-52" y="-50" width="104" height="80" rx="32" fill="url(#purpleHexGrad)" stroke="#ffffff" strokeWidth="2" />
                    <rect x="-41" y="-41" width="82" height="60" rx="24" fill="#0a0014" stroke="#c040ff" strokeWidth="2" />
                    <motion.g fill="#00ffff" filter="url(#cyanGlow)"
                        animate={{ opacity: [0.4, 1, 1, 1, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>
                        <ellipse cx="-19" cy="-11" rx="13" ry="14" />
                        <ellipse cx="19" cy="-11" rx="13" ry="14" />
                    </motion.g>
                    <circle cx="-16" cy="-15" r="4.5" fill="#ffffff" />
                    <circle cx="22" cy="-15" r="4.5" fill="#ffffff" />
                    <motion.path d="M -11 9 Q 0 20 11 9" fill="none" stroke="#00ffff" strokeWidth="2.5" strokeLinecap="round"
                        animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }} />
                    <ellipse cx="-28" cy="7" rx="6" ry="4" fill="#ff66cc" opacity="0.5" />
                    <ellipse cx="28" cy="7" rx="6" ry="4" fill="#ff66cc" opacity="0.5" />
                </g>
            </motion.g>

            {/* Bottom Title */}
            <g transform="translate(400, 440)">
                <text x="0" y="0" textAnchor="middle" fontFamily="'Inter', 'Segoe UI', sans-serif" fontWeight="900" fontSize="28" fill="#FFFFFF" letterSpacing="-0.3">
                    Master C++ with AI Tutor
                </text>
                <rect x="-150" y="8" width="300" height="3" rx="1.5" fill="url(#waveGrad)" opacity="0.6" />
            </g>
        </motion.svg>
    );
};

export default HeroEntity;