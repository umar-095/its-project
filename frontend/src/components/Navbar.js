import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiHome, FiZap, FiTrendingUp, FiBookOpen,
    FiBell, FiUser, FiLogOut, FiSettings, FiSun, FiMoon,
    FiSearch, FiCpu, FiMenu, FiX,
    FiInfo
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import MainLogo from './MainLogo';
import { preloadRoute } from '../utils/routeLoaders';
import { notificationAPI } from '../services/api';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    
    const [profileOpen, setProfileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notificationError, setNotificationError] = useState('');
    const [notificationLoading, setNotificationLoading] = useState(true);

    const profileRef = useRef(null);
    const searchRef = useRef(null);
    const notifRef = useRef(null);
    const sidebarRef = useRef(null);
    const profileButtonRef = useRef(null);
    const notifButtonRef = useRef(null);
    const searchButtonRef = useRef(null);
    const sidebarButtonRef = useRef(null);

    const isDark = theme === 'dark';

    const colors = {
        navBg: isDark ? 'rgba(11,17,32,0.86)' : 'rgba(255,255,255,0.82)',
        border: isDark ? 'rgba(148,163,184,0.14)' : 'rgba(148,163,184,0.2)',
        text: isDark ? '#F1F5F9' : '#1E3A5F',
        textMuted: isDark ? '#94A3B8' : '#64748B',
        hoverBg: isDark ? '#1E293B' : '#F1F5F9',
        activeColor: '#2563EB',
        activeBg: isDark ? 'rgba(37,99,235,0.18)' : '#EFF6FF',
    };

    const handleLogout = () => {
        logout();
        toast.success('Logged out');
        navigate('/login');
    };

    const fetchNotifications = useCallback(async () => {
        setNotificationLoading(true);
        try {
            const response = await notificationAPI.getNotifications();
            if (!response.data.success) throw new Error('Notifications request was unsuccessful');
            setNotifications(response.data.data.notifications || []);
            setUnreadCount(response.data.data.unreadCount || 0);
            setNotificationError('');
        } catch (error) {
            console.error('Error loading notifications:', error);
            setNotificationError('Unable to load notifications.');
        } finally {
            setNotificationLoading(false);
        }
    }, []);

    useEffect(() => {
        if (user) fetchNotifications();
    }, [fetchNotifications, user]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate('/dashboard');
            toast.info(`Searching for: "${searchQuery}"`);
            setSearchQuery('');
            setSearchOpen(false);
        }
    };

    // Click outside handler
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                profileOpen &&
                profileRef.current &&
                !profileRef.current.contains(event.target) &&
                profileButtonRef.current &&
                !profileButtonRef.current.contains(event.target)
            ) {
                setProfileOpen(false);
            }
            if (
                notifOpen &&
                notifRef.current &&
                !notifRef.current.contains(event.target) &&
                notifButtonRef.current &&
                !notifButtonRef.current.contains(event.target)
            ) {
                setNotifOpen(false);
            }
            if (
                searchOpen &&
                searchRef.current &&
                !searchRef.current.contains(event.target) &&
                searchButtonRef.current &&
                !searchButtonRef.current.contains(event.target)
            ) {
                setSearchOpen(false);
            }
            if (
                sidebarOpen &&
                sidebarRef.current &&
                !sidebarRef.current.contains(event.target) &&
                sidebarButtonRef.current &&
                !sidebarButtonRef.current.contains(event.target)
            ) {
                setSidebarOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [profileOpen, notifOpen, searchOpen, sidebarOpen]);

    const navLinks = [
        { name: 'Dashboard', path: '/dashboard', icon: <FiHome size={18} /> },
        { name: 'Quiz', path: '/quiz', icon: <FiZap size={18} /> },
        { name: 'Progress', path: '/progress', icon: <FiTrendingUp size={18} /> },
        { name: 'Learn & Practice', path: '/learn', icon: <FiBookOpen size={18} /> },
        { name: 'About', path: '/about', icon: <FiInfo size={18} /> },
    ];

    const formatNotificationTime = (date) => {
        const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
        return new Date(date).toLocaleDateString();
    };

    return (
        <>
            <motion.nav
                className="app-navbar"
                initial={{ y: -80 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5, type: 'spring' }}
                style={{
                    background: colors.navBg,
                    backdropFilter: 'blur(24px) saturate(160%)',
                    WebkitBackdropFilter: 'blur(24px) saturate(160%)',
                    borderBottom: `1px solid ${colors.border}`,
                    boxShadow: isDark
                        ? '0 12px 40px rgba(0,0,0,0.22)'
                        : '0 12px 36px rgba(30,58,95,0.07)',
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
                    height: '72px',
                    padding: '0 10px',
                }} className="app-navbar-inner">
                    {/* Left: Logo + Mobile Menu */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }} className="app-navbar-brand">
                        <button
                            ref={sidebarButtonRef}
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            style={{
                                display: 'none',
                                background: 'none',
                                border: 'none',
                                color: colors.text,
                                fontSize: '22px',
                                cursor: 'pointer',
                                padding: '4px',
                            }}
                            className="mobile-menu-btn"
                        >
                            <FiMenu />
                        </button>
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            onClick={() => navigate('/dashboard')}
                            className="app-navbar-logo"
                            style={{
                                cursor: 'pointer',
                                flexShrink: 0,
                                minWidth: '200px',
                                display: 'flex',
                                alignItems: 'center',
                            }}
                        >
                            <MainLogo width={260} height={50} />
                        </motion.div>
                    </div>

                    {/* Center: Nav Links (Desktop) */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }} className="desktop-nav">
                        {navLinks.map((link) => {
                            const isActive = location.pathname === link.path;
                            return (
                                <motion.button
                                    key={link.path}
                                    onClick={() => navigate(link.path)}
                                    onMouseEnter={() => preloadRoute(link.path)}
                                    onFocus={() => preloadRoute(link.path)}
                                    onTouchStart={() => preloadRoute(link.path)}
                                    whileHover={{ scale: 1.04 }}
                                    whileTap={{ scale: 0.96 }}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        padding: '8px 16px', borderRadius: '10px',
                                        border: 'none', cursor: 'pointer',
                                        fontFamily: "'Inter', sans-serif",
                                        fontSize: '14px', fontWeight: isActive ? 600 : 500,
                                        color: isActive ? colors.activeColor : colors.text,
                                        background: isActive ? colors.activeBg : 'transparent',
                                        transition: 'all 0.2s ease',
                                        whiteSpace: 'nowrap',
                                        position: 'relative',
                                    }}
                                >
                                    {link.icon}
                                    {link.name}
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeNav"
                                            style={{
                                                position: 'absolute',
                                                bottom: '-2px',
                                                left: '20%',
                                                width: '60%',
                                                height: '2px',
                                                background: 'linear-gradient(90deg, #2563EB, #0D9488)',
                                                borderRadius: '2px',
                                            }}
                                        />
                                    )}
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Right: Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }} className="app-navbar-actions">

                        <motion.button
                            onClick={() => navigate('/aitutor')}
                            onMouseEnter={() => preloadRoute('/aitutor')}
                            onFocus={() => preloadRoute('/aitutor')}
                            onTouchStart={() => preloadRoute('/aitutor')}
                            whileHover={{ 
                                scale: 1.05, 
                                boxShadow: '0 8px 25px rgba(124,58,237,0.35)' 
                            }}
                            whileTap={{ scale: 0.95 }}
                            aria-label="Open AI Tutor"
                            className="app-navbar-ai-button"
                            style={{
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '8px',
                                padding: '8px 18px', 
                                borderRadius: '10px',
                                border: 'none', 
                                cursor: 'pointer',
                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                color: '#FFFFFF',
                                fontSize: '13px',
                                fontWeight: 700,
                                fontFamily: "'Inter', sans-serif",
                                boxShadow: '0 8px 22px rgba(37,99,235,0.24)',
                                transition: 'all 0.2s ease',
                            }}
                        >
                            <FiCpu size={16} />
                            <span className="app-navbar-ai-label">AI Tutor</span>
                        </motion.button>

                        <motion.button
                            ref={notifButtonRef}
                            onClick={() => {
                                const isOpening = !notifOpen;
                                setNotifOpen(isOpening);
                                if (isOpening && user) fetchNotifications();
                            }}
                            whileHover={{ scale: 1.05 }}
                            style={{
                                width: '38px', height: '38px', borderRadius: '10px',
                                border: 'none', cursor: 'pointer',
                                background: 'transparent', color: colors.textMuted,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                position: 'relative',
                            }}
                        >
                            <FiBell size={18} />
                            {unreadCount > 0 && (
                                <span style={{
                                    position: 'absolute',
                                    top: '2px',
                                    right: '2px',
                                    width: '18px',
                                    height: '18px',
                                    borderRadius: '50%',
                                    background: '#EF4444',
                                    color: '#FFF',
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    {unreadCount}
                                </span>
                            )}
                        </motion.button>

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

                        <div style={{ position: 'relative' }} ref={profileRef}>
                            <motion.button
                                ref={profileButtonRef}
                                onClick={() => setProfileOpen(!profileOpen)}
                                whileHover={{ scale: 1.01 }}
                                aria-label={`Account menu for ${user?.name || 'User'}`}
                                aria-expanded={profileOpen}
                                className="app-navbar-profile-button"
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '10px',
                                    padding: '6px 12px 6px 8px', borderRadius: '14px',
                                    border: `1px solid ${colors.border}`,
                                    cursor: 'pointer',
                                    background: isDark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255,255,255,0.94)',
                                    boxShadow: isDark ? '0 8px 22px rgba(15, 23, 42, 0.24)' : '0 8px 22px rgba(148, 163, 184, 0.2)',
                                    fontFamily: "'Inter', sans-serif",
                                }}
                            >
                                <div style={{
                                    width: '36px', height: '36px', borderRadius: '11px',
                                    background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    boxShadow: '0 6px 16px rgba(37,99,235,0.3)',
                                    flexShrink: 0,
                                }}>
                                    <FiUser size={16} color="#fff" />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }}>
                                    <span style={{
                                        fontSize: '13px', fontWeight: 700, color: colors.text,
                                        lineHeight: 1.2, whiteSpace: 'nowrap', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis',
                                    }} className="app-navbar-profile-name">
                                        {user?.name || 'User'}
                                    </span>
                                </div>
                            </motion.button>

                            <AnimatePresence>
                                {profileOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.15 }}
                                        style={{
                                            position: 'absolute',
                                            right: 0,
                                            top: '100%',
                                            marginTop: '8px',
                                            background: isDark ? '#1E293B' : '#FFFFFF',
                                            borderRadius: '14px',
                                            padding: '6px',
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

                {/* Search Bar */}
                <AnimatePresence>
                    {searchOpen && (
                        <motion.div
                            ref={searchRef}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            style={{ overflow: 'hidden' }}
                        >
                            <form onSubmit={handleSearch} style={{
                                padding: '12px 0 16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                borderTop: `1px solid ${colors.border}`,
                            }}>
                                <FiSearch size={20} color={colors.textMuted} />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search courses, topics, chats, users..."
                                    style={{
                                        flex: 1,
                                        padding: '10px 16px',
                                        borderRadius: '10px',
                                        border: `1px solid ${colors.border}`,
                                        background: isDark ? '#0F172A' : '#F1F5F9',
                                        color: colors.text,
                                        fontSize: '14px',
                                        fontFamily: "'Inter', sans-serif",
                                        outline: 'none',
                                    }}
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    style={{
                                        padding: '10px 20px',
                                        background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                        color: '#FFF',
                                        border: 'none',
                                        borderRadius: '10px',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        fontFamily: "'Inter', sans-serif",
                                    }}
                                >
                                    Search
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSearchOpen(false)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: colors.textMuted,
                                        cursor: 'pointer',
                                        fontSize: '20px',
                                    }}
                                >
                                    <FiX />
                                </button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.nav>

            {/* Notifications Dropdown */}
            <AnimatePresence>
                {notifOpen && (
                    <motion.div
                        ref={notifRef}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        style={{
                            position: 'fixed',
                            top: '80px',
                            right: '20px',
                            width: '360px',
                            maxHeight: '400px',
                            overflowY: 'auto',
                            background: isDark ? '#1E293B' : '#FFFFFF',
                            borderRadius: '16px',
                            padding: '16px',
                            boxShadow: isDark
                                ? '0 20px 50px rgba(0,0,0,0.5)'
                                : '0 20px 50px rgba(0,0,0,0.15)',
                            border: `1px solid ${colors.border}`,
                            zIndex: 2000,
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <h4 style={{ fontSize: '16px', fontWeight: 700, color: colors.text }}>Notifications</h4>
                            <button
                                onClick={() => setNotifOpen(false)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: colors.textMuted,
                                    fontSize: '20px',
                                    cursor: 'pointer',
                                }}
                            >
                                <FiX />
                            </button>
                        </div>
                        {notificationLoading ? (
                            <p style={{ padding: '12px', color: colors.textMuted, fontSize: '13px' }}>Loading notifications...</p>
                        ) : notificationError ? (
                            <p style={{ padding: '12px', color: colors.textMuted, fontSize: '13px' }}>{notificationError}</p>
                        ) : notifications.length === 0 ? (
                            <p style={{ padding: '12px', color: colors.textMuted, fontSize: '13px' }}>No notifications yet.</p>
                        ) : notifications.map((n) => (
                            <div
                                key={n._id}
                                style={{
                                    padding: '10px 12px',
                                    borderRadius: '10px',
                                    background: !n.read ? (isDark ? 'rgba(37,99,235,0.1)' : '#EFF6FF') : 'transparent',
                                    marginBottom: '6px',
                                    borderLeft: !n.read ? `3px solid #2563EB` : 'none',
                                }}
                            >
                                <p style={{ fontSize: '13px', color: colors.text }}>{n.message}</p>
                                <p style={{ fontSize: '11px', color: colors.textMuted }}>{formatNotificationTime(n.createdAt)}</p>
                            </div>
                        ))}
                        <button
                            onClick={() => { setNotifOpen(false); navigate('/notifications'); }}
                            style={{
                                width: '100%',
                                padding: '10px',
                                background: 'none',
                                border: 'none',
                                color: colors.primary,
                                fontSize: '13px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                textAlign: 'center',
                            }}
                        >
                            View All Notifications
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mobile Sidebar */}
            <AnimatePresence>
                {sidebarOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSidebarOpen(false)}
                            style={{
                                position: 'fixed',
                                inset: 0,
                                background: 'rgba(0,0,0,0.5)',
                                zIndex: 999,
                            }}
                        />
                        <motion.div
                            ref={sidebarRef}
                            initial={{ x: -300 }}
                            animate={{ x: 0 }}
                            exit={{ x: -300 }}
                            style={{
                                position: 'fixed',
                                top: 0,
                                left: 0,
                                bottom: 0,
                                width: '280px',
                                background: isDark ? '#0F172A' : '#FFFFFF',
                                zIndex: 1000,
                                padding: '20px',
                                boxShadow: '0 0 50px rgba(0,0,0,0.2)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                <MainLogo width={180} height={40} />
                                <button
                                    onClick={() => setSidebarOpen(false)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: colors.text,
                                        fontSize: '24px',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <FiX />
                                </button>
                            </div>
                            {navLinks.map((link) => (
                                <button
                                    key={link.path}
                                    onClick={() => { navigate(link.path); setSidebarOpen(false); }}
                                    onMouseEnter={() => preloadRoute(link.path)}
                                    onFocus={() => preloadRoute(link.path)}
                                    onTouchStart={() => preloadRoute(link.path)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '12px',
                                        width: '100%', padding: '12px 16px', borderRadius: '10px',
                                        border: 'none', cursor: 'pointer',
                                        background: location.pathname === link.path ? colors.activeBg : 'transparent',
                                        color: location.pathname === link.path ? colors.activeColor : colors.text,
                                        fontSize: '15px', fontWeight: location.pathname === link.path ? 600 : 500,
                                        fontFamily: "'Inter', sans-serif",
                                        marginBottom: '4px',
                                    }}
                                >
                                    {link.icon}
                                    {link.name}
                                </button>
                            ))}
                            <hr style={{ borderColor: colors.border, margin: '12px 0' }} />
                            <button
                                onClick={() => { navigate('/aitutor'); setSidebarOpen(false); }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '12px',
                                    width: '100%', padding: '12px 16px', borderRadius: '10px',
                                    border: 'none', cursor: 'pointer',
                                    background: 'linear-gradient(135deg, #2563EB15, #0D948815)',
                                    color: '#2563EB',
                                    fontSize: '15px', fontWeight: 600,
                                    fontFamily: "'Inter', sans-serif",
                                }}
                            >
                                <FiCpu size={18} /> AI Tutor
                            </button>
                            <button
                                onClick={() => { navigate('/profile'); setSidebarOpen(false); }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '12px',
                                    width: '100%', padding: '12px 16px', borderRadius: '10px',
                                    border: 'none', cursor: 'pointer',
                                    background: 'transparent',
                                    color: colors.text,
                                    fontSize: '15px', fontWeight: 500,
                                    fontFamily: "'Inter', sans-serif",
                                    marginTop: '4px',
                                }}
                            >
                                <FiUser size={18} /> Profile
                            </button>
                            <button
                                onClick={handleLogout}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '12px',
                                    width: '100%', padding: '12px 16px', borderRadius: '10px',
                                    border: 'none', cursor: 'pointer',
                                    background: 'transparent',
                                    color: '#EF4444',
                                    fontSize: '15px', fontWeight: 500,
                                    fontFamily: "'Inter', sans-serif",
                                    marginTop: '4px',
                                }}
                            >
                                <FiLogOut size={18} /> Logout
                            </button>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <style>{`
                @media (max-width: 1024px) {
                    .desktop-nav { display: none !important; }
                    .mobile-menu-btn { display: block !important; }
                }
                @media (min-width: 1025px) {
                    .mobile-menu-btn { display: none !important; }
                }
            `}</style>
        </>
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
    transition: 'all 0.2s ease',
});

export default Navbar;