import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiFileText, FiClock, FiSearch } from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import AdminNavbar from '../../components/AdminNavbar';
import { auditAPI } from '../../services/api';
import { toast } from 'react-toastify';

const AuditLog = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
    };

    const typeColors = {
        quiz: '#0D9488',
        feedback: '#D97706',
        user_management: '#7C3AED',
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const response = await auditAPI.getLogs();
            if (response.data.success) {
                setLogs(response.data.data);
            }
        } catch (error) {
            toast.error('Failed to load audit logs');
        } finally {
            setLoading(false);
        }
    };

    const filteredLogs = logs.filter(log =>
        log.user.toLowerCase().includes(search.toLowerCase()) ||
        log.action.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <AdminNavbar />
            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px 48px' }}>
                
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #EF4444, #F97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 25px rgba(239,68,68,0.4)' }}>
                            <FiFileText size={24} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '28px', fontWeight: 800, color: colors.text }}>Audit Log</h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>Real system activity from database</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
                    <div style={{ position: 'relative', maxWidth: '400px' }}>
                        <FiSearch style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: colors.textMuted }} />
                        <input type="text" placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)}
                            style={{ width: '100%', padding: '12px 16px 12px 44px', background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '14px', fontSize: '14px', fontFamily: "'Inter', sans-serif", color: colors.text, outline: 'none' }} />
                    </div>
                </motion.div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px' }}>
                        <div style={{ width: '40px', height: '40px', border: '3px solid #334155', borderTop: '3px solid #A78BFA', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto' }} />
                    </div>
                ) : (
                    <div style={{ background: colors.surface, borderRadius: '20px', border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 2fr 1fr', padding: '14px 20px', background: colors.bg, borderBottom: `1px solid ${colors.border}`, fontSize: '11px', fontWeight: 700, color: colors.textSecondary, textTransform: 'uppercase' }}>
                            <span>User</span><span>Action</span><span>Details</span><span>Time</span>
                        </div>
                        {filteredLogs.map((log, i) => (
                            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 2fr 1fr', padding: '14px 20px', alignItems: 'center', borderBottom: i < filteredLogs.length - 1 ? `1px solid ${colors.border}` : 'none', fontSize: '13px', color: colors.text }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: typeColors[log.type] || '#64748B' }} />
                                    <span>{log.user}</span>
                                </div>
                                <span>{log.action}</span>
                                <span style={{ color: colors.textSecondary, fontSize: '12px' }}>{log.target}</span>
                                <span style={{ color: colors.textMuted, fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <FiClock size={11} />
                                    {new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        ))}
                        {filteredLogs.length === 0 && (
                            <div style={{ padding: '60px', textAlign: 'center', color: colors.textMuted }}>No logs found</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AuditLog;