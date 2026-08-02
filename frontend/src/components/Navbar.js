import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiHome, FiZap, FiTrendingUp, FiBookOpen,
    FiBell, FiUser, FiLogOut, FiSettings, FiSun, FiMoon
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import MainLogo from './MainLogo';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [profileOpen, setProfileOpen] = useState(false);

    const isDark = theme === 'dark';

    const colors = {
        navBg: isDark ? 'rgba(15,23,42,0.95)' : 'rgba(255,255,255,0.95)',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E3A5F',
        textMuted: isDark ? '#94A3B8' : '#64748B',
        hoverBg: isDark ? '#1E293B' : '#F1F5F9',
        activeColor: '#2563EB',
        activeBg: isDark ? 'rgba(37,99,235,0.15)' : '#EFF6FF',
    };

    const handleLogout = () => {
        logout();
        toast.success('Logged out');
        navigate('/login');
    };

    const navLinks = [
        { name: 'Dashboard', path: '/dashboard', icon: <FiHome size={16} /> },
        { name: 'Start Quiz', path: '/quiz', icon: <FiZap size={16} /> },
        { name: 'Progress', path: '/progress', icon: <FiTrendingUp size={16} /> },
        { name: 'Resources', path: '/recommendations', icon: <FiBookOpen size={16} /> },
    ];

    return (
        <motion.nav
            initial={{ y: -80 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, type: 'spring' }}
            style={{
                background: colors.navBg,
                backdropFilter: 'blur(20px)',
                borderBottom: `1px solid ${colors.border}`,
                position: 'sticky',
                top: 0,
                zIndex: 1000,
                padding: '0 16px',
                overflow: 'visible',
            }}
        >
            <div style={{
                maxWidth: '1500px',
                margin: '0 auto',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: '80px',
                padding: '0 10px',
            }}>
                {/* Left: Logo */}
                <motion.div
                    whileHover={{ scale: 1.02 }}
                    onClick={() => navigate('/dashboard')}
                    style={{
                        cursor: 'pointer',
                        flexShrink: 0,
                        marginRight: '20px',
                        minWidth: '220px',
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    <MainLogo width={280} height={55} />
                </motion.div>

                {/* Center: Nav Links */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    {navLinks.map((link) => {
                        const isActive = location.pathname === link.path;
                        return (
                            <motion.button
                                key={link.path}
                                onClick={() => navigate(link.path)}
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    padding: '8px 16px', borderRadius: '10px',
                                    border: 'none', cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    fontSize: '14px', fontWeight: isActive ? 600 : 500,
                                    color: isActive ? colors.activeColor : colors.text,
                                    background: isActive ? colors.activeBg : 'transparent',
                                    transition: 'all 0.2s ease',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {link.icon}
                                {link.name}
                            </motion.button>
                        );
                    })}
                </div>

                {/* Right: Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, marginLeft: '16px' }}>
                    {/* Theme Toggle */}
                    <motion.button
                        onClick={toggleTheme}
                        whileHover={{ scale: 1.1, rotate: 15 }}
                        whileTap={{ scale: 0.9 }}
                        style={{
                            width: '38px', height: '38px', borderRadius: '10px',
                            border: 'none', cursor: 'pointer',
                            background: isDark ? '#1E293B' : '#F1F5F9',
                            color: colors.text,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '18px',
                        }}
                        title={`Switch to ${isDark ? 'Light' : 'Dark'} mode`}
                    >
                        {isDark ? <FiSun /> : <FiMoon />}
                    </motion.button>

                    {/* Notifications */}
                    <motion.button
                        onClick={() => navigate('/notifications')}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        style={{
                            width: '38px', height: '38px', borderRadius: '10px',
                            border: 'none', cursor: 'pointer',
                            background: 'transparent', color: colors.textMuted,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                    >
                        <FiBell size={18} />
                    </motion.button>

                    {/* Profile Dropdown */}
                    <div style={{ position: 'relative' }}>
                        <motion.button
                            onClick={() => setProfileOpen(!profileOpen)}
                            whileHover={{ scale: 1.05 }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                padding: '6px 12px', borderRadius: '10px',
                                border: 'none', cursor: 'pointer',
                                background: 'transparent', fontFamily: "'Inter', sans-serif",
                            }}
                        >
                            <div style={{
                                width: '32px', height: '32px', borderRadius: '50%',
                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <FiUser size={16} color="#fff" />
                            </div>
                            <span style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>
                                {user?.name?.split(' ')[0]}
                            </span>
                        </motion.button>

                        <AnimatePresence>
                            {profileOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ duration: 0.15 }}
                                    style={{
                                        position: 'absolute', right: 0, top: '100%',
                                        marginTop: '8px',
                                        background: isDark ? '#1E293B' : '#FFFFFF',
                                        borderRadius: '14px', padding: '6px',
                                        minWidth: '180px',
                                        boxShadow: isDark
                                            ? '0 20px 50px rgba(0,0,0,0.5)'
                                            : '0 20px 50px rgba(0,0,0,0.1)',
                                        border: `1px solid ${colors.border}`,
                                        zIndex: 100,
                                    }}
                                >
                                    <button
                                        onClick={() => { navigate('/profile'); setProfileOpen(false); }}
                                        style={dropdownItemStyle(colors)}
                                    >
                                        <FiUser size={14} /> My Profile
                                    </button>
                                    <button
                                        onClick={() => { navigate('/settings'); setProfileOpen(false); }}
                                        style={dropdownItemStyle(colors)}
                                    >
                                        <FiSettings size={14} /> Settings
                                    </button>
                                    <div style={{ height: '1px', background: colors.border, margin: '4px 0' }} />
                                    <button
                                        onClick={handleLogout}
                                        style={{ ...dropdownItemStyle(colors), color: '#EF4444' }}
                                    >
                                        <FiLogOut size={14} /> Logout
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </motion.nav>
    );
};

const dropdownItemStyle = (colors) => ({
    display: 'flex', alignItems: 'center', gap: '8px',
    width: '100%', padding: '10px 14px', borderRadius: '8px',
    border: 'none', cursor: 'pointer',
    background: 'transparent', color: colors.text,
    fontSize: '13px', fontWeight: 500,
    fontFamily: "'Inter', sans-serif",
    textAlign: 'left',
});

export default Navbar;