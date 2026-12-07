import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiUsers, FiBarChart2, FiMessageSquare, FiFileText,
    FiLogOut, FiUser, FiShield, FiLock
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import MainLogo from './MainLogo';
import { preloadRoute } from '../utils/routeLoaders';

const AdminNavbar = () => {
    const { user, logout } = useAuth();
    const { theme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [profileOpen, setProfileOpen] = useState(false);
    const isDark = theme === 'dark';

    const handleLogout = () => {
        logout();
        toast.success('Logged out');
        navigate('/login');
    };

    const openProfileSection = (section) => {
        navigate(`/admin/profile?section=${section}`);
        setProfileOpen(false);
    };

   const navLinks = [
        { name: 'Users', path: '/admin', icon: <FiUsers size={16} /> },
        { name: 'Reports', path: '/admin/reports', icon: <FiBarChart2 size={16} /> },
        { name: 'Feedback', path: '/admin/feedback', icon: <FiMessageSquare size={16} /> },
        { name: 'Audit Log', path: '/admin/audit', icon: <FiFileText size={16} /> },
    ];


    const isActive = (path) => {
        if (path === '/admin') return location.pathname === '/admin';
        return location.pathname.startsWith(path);
    };

    const colors = {
        navBg: isDark ? '#0F172A' : '#1E293B',
        border: isDark ? '#1E293B' : '#334155',
        text: isDark ? '#F1F5F9' : '#F1F5F9',
        textMuted: isDark ? '#94A3B8' : '#94A3B8',
        activeColor: '#A78BFA',
        activeBg: 'rgba(124,58,237,0.1)',
    };

    return (
        <motion.nav
            className="admin-navbar"
            initial={{ y: -80 }} animate={{ y: 0 }} transition={{ duration: 0.5, type: 'spring' }}
            style={{
                background: 'linear-gradient(110deg, rgba(15,23,42,0.98), rgba(30,41,59,0.96) 58%, rgba(29,38,66,0.98))',
                backdropFilter: 'blur(24px) saturate(150%)',
                WebkitBackdropFilter: 'blur(24px) saturate(150%)',
                borderBottom: `1px solid rgba(148,163,184,0.16)`,
                boxShadow: '0 12px 38px rgba(15,23,42,0.2)',
                position: 'sticky', top: 0, zIndex: 1000,
                padding: '0 16px', overflow: 'visible',
            }}
        >
            <div style={{ maxWidth: '1500px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '72px', padding: '0 10px' }}>
                
                <motion.div whileHover={{ scale: 1.02 }} onClick={() => navigate('/admin')}
                    style={{ cursor: 'pointer', flexShrink: 0, marginRight: '16px', minWidth: '260px', display: 'flex', alignItems: 'center' }}>
                    <MainLogo width={260} height={55} />
                </motion.div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(124,58,237,0.15)', padding: '6px 14px', borderRadius: '10px', border: '1px solid rgba(124,58,237,0.3)', flexShrink: 0 }}>
                    <FiShield size={14} color="#A78BFA" />
                    <span style={{ color: '#A78BFA', fontSize: '12px', fontWeight: 700, letterSpacing: '1px' }}>ADMIN</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    {navLinks.map((link) => (
                        <motion.button key={link.path} onClick={() => navigate(link.path)}
                            onMouseEnter={() => preloadRoute(link.path)}
                            onFocus={() => preloadRoute(link.path)}
                            onTouchStart={() => preloadRoute(link.path)}
                            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px',
                                borderRadius: '10px', border: 'none', cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif", fontSize: '13px',
                                fontWeight: isActive(link.path) ? 600 : 500,
                                color: isActive(link.path) ? colors.activeColor : colors.textMuted,
                                background: isActive(link.path) ? colors.activeBg : 'transparent',
                                transition: 'all 0.2s ease', whiteSpace: 'nowrap',
                            }}>
                            {link.icon} {link.name}
                        </motion.button>
                    ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, marginLeft: '16px' }}>
                    {/* Profile */}
                    <div style={{ position: 'relative' }}>
                        <motion.button onClick={() => setProfileOpen(!profileOpen)} whileHover={{ scale: 1.05 }}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: 'transparent', fontFamily: "'Inter', sans-serif" }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #7C3AED, #EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <FiUser size={16} color="#fff" />
                            </div>
                            <span style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>{user?.name?.split(' ')[0]}</span>
                        </motion.button>

                        <AnimatePresence>
                            {profileOpen && (
                                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}
                                    style={{ position: 'absolute', right: 0, top: '100%', marginTop: '8px', background: isDark ? '#1E293B' : '#FFFFFF', borderRadius: '14px', padding: '6px', minWidth: '230px', boxShadow: isDark ? '0 20px 50px rgba(0,0,0,0.5)' : '0 20px 50px rgba(0,0,0,0.15)', border: `1px solid ${colors.border}`, zIndex: 100 }}>
                                    <div style={{ padding: '10px 12px 12px', borderBottom: `1px solid ${colors.border}`, marginBottom: '4px' }}>
                                        <p style={{ color: colors.text, fontSize: '13px', fontWeight: 700 }}>{user?.name || 'Administrator'}</p>
                                        <p style={{ color: colors.textMuted, fontSize: '11px', marginTop: '3px' }}>{user?.email || 'Admin account'}</p>
                                    </div>
                                    <button onClick={() => openProfileSection('profile')} style={dropdownStyle(colors)}>
                                        <FiUser size={14} /> Profile
                                    </button>
                                    <button onClick={() => openProfileSection('settings')} style={dropdownStyle(colors)}>
                                        <FiShield size={14} /> Settings
                                    </button>
                                    <button onClick={() => openProfileSection('password')} style={dropdownStyle(colors)}>
                                        <FiLock size={14} /> Change Password
                                    </button>
                                    <div style={{ height: '1px', background: colors.border, margin: '4px 0' }} />
                                    <button onClick={handleLogout} style={{ ...dropdownStyle(colors), color: '#EF4444' }}>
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

const dropdownStyle = (colors) => ({
    display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '10px 14px',
    borderRadius: '8px', border: 'none', cursor: 'pointer', background: 'transparent',
    color: colors.textMuted, fontSize: '13px', fontWeight: 500,
    fontFamily: "'Inter', sans-serif", textAlign: 'left',
});

export default AdminNavbar;