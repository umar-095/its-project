import React from 'react';
import { motion } from 'framer-motion';

const HeroEntity = ({ size = 320 }) => {
    return (
        <motion.svg
            width={size}
            height={size * 0.85}
            viewBox="0 0 320 270"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            {/* Large bold ring */}
            <motion.circle
                cx="200" cy="130" r="90"
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="3"
                strokeDasharray="10 5"
                animate={{ rotate: 360 }}
                transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '200px 130px' }}
            />

            {/* Thick inner ring */}
            <motion.circle
                cx="200" cy="130" r="60"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="8"
                animate={{ rotate: -360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '200px 130px' }}
            />

            {/* Solid center circle */}
            <motion.circle
                cx="200" cy="130" r="28"
                fill="rgba(255,255,255,0.1)"
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="2.5"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
            />

            {/* Core dot */}
            <motion.circle
                cx="200" cy="130" r="6"
                fill="white"
                opacity="0.8"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
            />

            {/* Diamond accent top-right */}
            <motion.g
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                style={{ transformOrigin: '275px 55px' }}
            >
                <rect x="265" y="45" width="20" height="20" rx="3" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" transform="rotate(45 275 55)" />
                <circle cx="275" cy="55" r="3" fill="white" opacity="0.7" />
            </motion.g>

            {/* Diamond accent bottom-left */}
            <motion.g
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity, delay: 0.5 }}
                style={{ transformOrigin: '125px 205px' }}
            >
                <rect x="115" y="195" width="20" height="20" rx="3" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" transform="rotate(45 125 205)" />
                <circle cx="125" cy="205" r="3" fill="white" opacity="0.6" />
            </motion.g>

            {/* Accent lines */}
            <motion.line x1="275" y1="55" x2="240" y2="95" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeDasharray="3 3"
                animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 3, repeat: Infinity }} />
            <motion.line x1="125" y1="205" x2="160" y2="165" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeDasharray="3 3"
                animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 3, repeat: Infinity, delay: 1 }} />

            {/* Small orbiting dots */}
            {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                <motion.circle
                    key={i}
                    r="4"
                    fill="white"
                    opacity="0.5"
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                    cx={200 + 90 * Math.cos((angle * Math.PI) / 180)}
                    cy={130 + 90 * Math.sin((angle * Math.PI) / 180)}
                />
            ))}
        </motion.svg>
    );
};

export default HeroEntity;