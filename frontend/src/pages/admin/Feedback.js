import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiMessageSquare, FiStar, FiUser, FiClock, FiTrash2 } from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import AdminNavbar from '../../components/AdminNavbar';
import { feedbackAPI } from '../../services/api';
import { toast } from 'react-toastify';

const Feedback = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
    };

    useEffect(() => { fetchFeedbacks(); }, []);

    const fetchFeedbacks = async () => {
        setLoading(true);
        try {
            const response = await feedbackAPI.getAll();
            setFeedbacks(response.data.data || []);
        } catch (error) {
            toast.error('Failed to load feedback');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <AdminNavbar />
            <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px 48px' }}>
                
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #D97706, #F59E0B)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 25px rgba(217,119,6,0.4)' }}>
                            <FiMessageSquare size={24} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '28px', fontWeight: 800, color: colors.text, marginBottom: '2px' }}>Student Feedback</h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>Reviews and ratings from students</p>
                        </div>
                    </div>
                </motion.div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px' }}>
                        <div style={{ width: '40px', height: '40px', border: '3px solid #334155', borderTop: '3px solid #A78BFA', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto' }} />
                    </div>
                ) : feedbacks.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {feedbacks.map((fb, i) => (
                            <motion.div key={fb._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                style={{ background: colors.surface, borderRadius: '18px', padding: '22px 24px', border: `1px solid ${colors.border}` }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #7C3AED, #EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '16px' }}>
                                            {fb.userName?.charAt(0) || 'U'}
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '14px', fontWeight: 700, color: colors.text }}>{fb.userName}</p>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                                                <FiClock size={12} color={colors.textMuted} />
                                                <span style={{ fontSize: '11px', color: colors.textMuted }}>
                                                    {new Date(fb.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '2px' }}>
                                        {[1,2,3,4,5].map((star) => (
                                            <FiStar key={star} size={16} fill={star <= fb.rating ? '#F59E0B' : 'none'} color={star <= fb.rating ? '#F59E0B' : colors.border} />
                                        ))}
                                    </div>
                                </div>
                                <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: 1.6, fontStyle: 'italic' }}>
                                    "{fb.message}"
                                </p>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div style={{ background: colors.surface, borderRadius: '20px', padding: '60px', textAlign: 'center', border: `1px solid ${colors.border}` }}>
                        <FiMessageSquare size={48} color={colors.textMuted} style={{ marginBottom: '12px', opacity: 0.3 }} />
                        <p style={{ color: colors.textMuted, fontSize: '14px' }}>No feedback received yet</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Feedback;