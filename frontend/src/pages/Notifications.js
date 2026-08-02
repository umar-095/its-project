import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiBell, FiCheck, FiCheckCircle, FiArrowLeft,
    FiClock, FiAward, FiZap, FiBookOpen, FiAlertCircle
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { notificationAPI } from '../services/api';
import { toast } from 'react-toastify';

const Notifications = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const isDark = theme === 'dark';

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
        primary: '#2563EB',
        teal: '#0D9488',
        gold: '#D97706',
        emerald: '#059669',
        rose: '#EC4899',
        unreadBg: isDark ? 'rgba(37,99,235,0.08)' : '#EFF6FF',
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const response = await notificationAPI.getNotifications();
            if (response.data.success) {
                setNotifications(response.data.data.notifications || []);
                setUnreadCount(response.data.data.unreadCount || 0);
            }
        } catch (error) {
            console.log('Loading notifications...');
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await notificationAPI.markAsRead(id);
            setNotifications(prev =>
                prev.map(n => n._id === id ? { ...n, read: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
            toast.success('Marked as read');
        } catch (error) {
            toast.error('Failed to update');
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationAPI.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            setUnreadCount(0);
            toast.success('All marked as read!');
        } catch (error) {
            toast.error('Failed to update');
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'quiz_completed': return <FiZap size={18} />;
            case 'badge_upgrade': return <FiAward size={18} />;
            case 'new_recommendation': return <FiBookOpen size={18} />;
            case 'system_alert': return <FiAlertCircle size={18} />;
            default: return <FiBell size={18} />;
        }
    };

    const getNotificationColor = (type) => {
        switch (type) {
            case 'quiz_completed': return '#2563EB';
            case 'badge_upgrade': return '#D97706';
            case 'new_recommendation': return '#0D9488';
            case 'system_alert': return '#EF4444';
            default: return '#64748B';
        }
    };

    const getTimeAgo = (date) => {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);
        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', background: colors.bg }}>
                <Navbar />
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                    <div style={{
                        width: '48px', height: '48px',
                        border: '4px solid #E2E8F0',
                        borderTop: '4px solid #2563EB',
                        borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite',
                    }} />
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <Navbar />
            
            <div style={{ maxWidth: '750px', margin: '0 auto', padding: '32px 24px 48px' }}>
                
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{ marginBottom: '28px' }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <button
                                onClick={() => navigate('/dashboard')}
                                style={{
                                    background: colors.surface, border: `1px solid ${colors.border}`,
                                    borderRadius: '10px', padding: '8px 12px', cursor: 'pointer',
                                    color: colors.textSecondary, display: 'flex', alignItems: 'center',
                                }}
                            >
                                <FiArrowLeft size={18} />
                            </button>
                            <div style={{
                                width: '44px', height: '44px', borderRadius: '14px',
                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                boxShadow: '0 8px 20px rgba(37,99,235,0.3)',
                            }}>
                                <FiBell size={22} color="#fff" />
                            </div>
                            <div>
                                <h1 style={{ fontSize: '26px', fontWeight: 800, color: colors.text }}>
                                    Notifications
                                </h1>
                                <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                                    {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
                                </p>
                            </div>
                        </div>
                        {unreadCount > 0 && (
                            <motion.button
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={markAllAsRead}
                                style={{
                                    padding: '10px 20px',
                                    background: colors.primary,
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                }}
                            >
                                <FiCheckCircle size={16} /> Mark All Read
                            </motion.button>
                        )}
                    </div>
                </motion.div>

                {/* Notifications List */}
                {notifications.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {notifications.map((notification, i) => (
                            <motion.div
                                key={notification._id}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                whileHover={{ x: 3 }}
                                style={{
                                    background: notification.read ? colors.surface : colors.unreadBg,
                                    borderRadius: '16px',
                                    padding: '18px 20px',
                                    border: `1px solid ${notification.read ? colors.border : colors.primary}30`,
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: '14px',
                                    cursor: notification.read ? 'default' : 'pointer',
                                    transition: 'all 0.2s ease',
                                    borderLeft: notification.read
                                        ? `1px solid ${colors.border}`
                                        : `4px solid ${getNotificationColor(notification.type)}`,
                                }}
                                onClick={() => !notification.read && markAsRead(notification._id)}
                            >
                                {/* Icon */}
                                <div style={{
                                    width: '40px', height: '40px', borderRadius: '12px',
                                    background: `${getNotificationColor(notification.type)}12`,
                                    color: getNotificationColor(notification.type),
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    flexShrink: 0,
                                }}>
                                    {getNotificationIcon(notification.type)}
                                </div>

                                {/* Content */}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={{
                                        fontSize: '14px', fontWeight: notification.read ? 500 : 600,
                                        color: colors.text, lineHeight: 1.4,
                                    }}>
                                        {notification.message}
                                    </p>
                                    <div style={{
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        marginTop: '4px',
                                    }}>
                                        <FiClock size={12} color={colors.textMuted} />
                                        <span style={{ fontSize: '11px', color: colors.textMuted }}>
                                            {getTimeAgo(notification.createdAt)}
                                        </span>
                                        {!notification.read && (
                                            <span style={{
                                                padding: '2px 8px', borderRadius: '6px',
                                                background: `${colors.primary}15`,
                                                color: colors.primary,
                                                fontSize: '10px', fontWeight: 600,
                                            }}>
                                                New
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Mark Read Button */}
                                {!notification.read && (
                                    <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            markAsRead(notification._id);
                                        }}
                                        style={{
                                            width: '32px', height: '32px', borderRadius: '8px',
                                            border: 'none', cursor: 'pointer',
                                            background: `${colors.primary}12`,
                                            color: colors.primary,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            flexShrink: 0,
                                        }}
                                        title="Mark as read"
                                    >
                                        <FiCheck size={14} />
                                    </motion.button>
                                )}
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                            textAlign: 'center', padding: '60px 20px',
                            background: colors.surface, borderRadius: '20px',
                            border: `1px solid ${colors.border}`,
                        }}
                    >
                        <div style={{
                            width: '70px', height: '70px', borderRadius: '20px',
                            background: `${colors.primary}10`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 16px',
                        }}>
                            <FiBell size={32} color={colors.primary} />
                        </div>
                        <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.text, marginBottom: '6px' }}>
                            No Notifications Yet
                        </h3>
                        <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                            Complete quizzes to receive updates about your progress!
                        </p>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Notifications;