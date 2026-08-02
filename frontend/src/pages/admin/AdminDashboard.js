import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiUsers, FiActivity, FiMessageSquare, FiBarChart2,
    FiTrendingUp, FiAward, FiTarget, FiClock, FiUserCheck,
    FiAlertCircle, FiArrowRight, FiShield
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import AdminNavbar from '../../components/AdminNavbar';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const isDark = theme === 'dark';
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [usersRes, quizRes] = await Promise.all([
                adminAPI.getUsers({ page: 1, limit: 1 }),
                adminAPI.getReport({ reportType: 'quiz_stats' }),
            ]);
            setStats({
                totalUsers: usersRes.data.data.pagination.totalUsers,
                quizStats: quizRes.data.data.report,
            });
        } catch (error) {
            console.log('Loading stats...');
        } finally {
            setLoading(false);
        }
    };

    const quickStats = [
        { icon: <FiUsers size={22} />, label: 'Total Users', value: stats?.totalUsers || 0, color: '#7C3AED', bg: isDark ? '#3B1F7E20' : '#F3E8FF' },
        { icon: <FiActivity size={22} />, label: 'Quiz Attempts', value: stats?.quizStats?.totalAttempts || 0, color: '#0D9488', bg: isDark ? '#064E3B20' : '#CCFBF1' },
        { icon: <FiMessageSquare size={22} />, label: 'Feedback', value: 'Active', color: '#D97706', bg: isDark ? '#78350F20' : '#FEF3C7' },
        { icon: <FiBarChart2 size={22} />, label: 'Avg Score', value: `${stats?.quizStats?.averageScore || 0}%`, color: '#2563EB', bg: isDark ? '#1E3A5F20' : '#DBEAFE' },
    ];

    const quickActions = [
        { icon: <FiUsers size={20} />, title: 'User Management', desc: 'Manage all registered users', path: '/admin/users', color: '#7C3AED' },
        { icon: <FiBarChart2 size={20} />, title: 'System Reports', desc: 'View analytics and insights', path: '/admin/reports', color: '#0D9488' },
        { icon: <FiMessageSquare size={20} />, title: 'Student Feedback', desc: 'Review student experiences', path: '/admin/feedback', color: '#D97706' },
        { icon: <FiShield size={20} />, title: 'Audit Log', desc: 'Track system activities', path: '/admin/audit', color: '#EF4444' },
    ];

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', background: colors.bg }}>
                <AdminNavbar />
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                    <div style={{ width: '44px', height: '44px', border: '3px solid #334155', borderTop: '3px solid #A78BFA', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <AdminNavbar />
            
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px 48px' }}>
                
                {/* Header */}
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '28px', fontWeight: 800, color: colors.text, marginBottom: '4px' }}>Admin Dashboard</h1>
                    <p style={{ fontSize: '14px', color: colors.textSecondary }}>Overview of your tutoring platform</p>
                </motion.div>

                {/* Quick Stats */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                    {quickStats.map((stat, i) => (
                        <div key={i} style={{ background: colors.surface, borderRadius: '18px', padding: '22px 20px', border: `1px solid ${colors.border}`, display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: stat.bg, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                {stat.icon}
                            </div>
                            <div>
                                <p style={{ fontSize: '22px', fontWeight: 800, color: colors.text }}>{stat.value}</p>
                                <p style={{ fontSize: '12px', color: colors.textSecondary }}>{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </motion.div>

                {/* Quick Actions */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.text, marginBottom: '16px' }}>Quick Actions</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                        {quickActions.map((action, i) => (
                            <motion.div key={i} whileHover={{ y: -4, boxShadow: `0 12px 30px ${action.color}20` }}
                                onClick={() => navigate(action.path)}
                                style={{ background: colors.surface, borderRadius: '18px', padding: '24px 20px', border: `1px solid ${colors.border}`, cursor: 'pointer', transition: 'all 0.3s ease', display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${action.color}20`, color: action.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{action.icon}</div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ fontSize: '15px', fontWeight: 700, color: colors.text }}>{action.title}</h4>
                                    <p style={{ fontSize: '12px', color: colors.textSecondary }}>{action.desc}</p>
                                </div>
                                <FiArrowRight size={16} color={colors.textSecondary} />
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default AdminDashboard;