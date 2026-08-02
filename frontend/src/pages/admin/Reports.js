import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    FiBarChart2, FiUsers, FiActivity, FiTarget,
    FiTrendingUp, FiDownload, FiCalendar, FiPrinter
} from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import AdminNavbar from '../../components/AdminNavbar';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const Reports = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [activeReport, setActiveReport] = useState('active_users');
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
        primary: '#7C3AED',
        teal: '#0D9488',
        gold: '#D97706',
        rose: '#EF4444',
    };

    const reportTypes = [
        { id: 'active_users', label: 'Active Users', icon: <FiUsers size={18} />, color: '#7C3AED' },
        { id: 'quiz_stats', label: 'Quiz Statistics', icon: <FiActivity size={18} />, color: '#0D9488' },
        { id: 'topic_performance', label: 'Topic Performance', icon: <FiTarget size={18} />, color: '#D97706' },
    ];

    useEffect(() => {
        fetchReport();
    }, [activeReport]);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const response = await adminAPI.getReport({
                reportType: activeReport,
                startDate: startDate || undefined,
                endDate: endDate || undefined,
            });
            if (response.data.success) {
                setReportData(response.data.data.report);
            }
        } catch (error) {
            toast.error('Failed to load report');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleExportCSV = () => {
        if (!reportData) return;
        let csv = '';
        if (activeReport === 'active_users') {
            csv = 'Metric,Value\n';
            csv += `Total Users,${reportData.totalUsers}\n`;
            csv += `Active Users,${reportData.activeUsers}\n`;
            csv += `Students,${reportData.students}\n`;
            csv += `Admins,${reportData.admins}\n`;
        }
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeReport}_report.csv`;
        a.click();
    };

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <AdminNavbar />
            
            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px 48px' }}>
                
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #0D9488, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 25px rgba(13,148,136,0.4)' }}>
                            <FiBarChart2 size={24} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '28px', fontWeight: 800, color: colors.text, marginBottom: '2px' }}>System Reports</h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>Analytics and performance insights</p>
                        </div>
                    </div>
                </motion.div>

                {/* Report Type Tabs */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    style={{ display: 'flex', gap: '10px', marginBottom: '28px', flexWrap: 'wrap' }}>
                    {reportTypes.map((type) => (
                        <button key={type.id} onClick={() => setActiveReport(type.id)}
                            style={{
                                padding: '12px 22px', borderRadius: '14px', border: `2px solid ${activeReport === type.id ? type.color : colors.border}`,
                                background: activeReport === type.id ? `${type.color}15` : colors.surface,
                                color: activeReport === type.id ? type.color : colors.textSecondary,
                                cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 600,
                                display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.3s ease',
                            }}>
                            {type.icon} {type.label}
                        </button>
                    ))}
                </motion.div>

                {/* Date Filters */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                    style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <FiCalendar size={16} color={colors.textSecondary} />
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                        style={{ padding: '10px 14px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.surface, color: colors.text, fontSize: '13px', fontFamily: "'Inter', sans-serif", outline: 'none' }} />
                    <span style={{ color: colors.textSecondary }}>to</span>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                        style={{ padding: '10px 14px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.surface, color: colors.text, fontSize: '13px', fontFamily: "'Inter', sans-serif", outline: 'none' }} />
                    <button onClick={fetchReport}
                        style={{ padding: '10px 20px', borderRadius: '12px', border: 'none', background: colors.primary, color: '#fff', cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '13px', fontWeight: 600 }}>
                        Apply Filter
                    </button>
                    <button onClick={handleExportCSV}
                        style={{ padding: '10px 16px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.surface, color: colors.textSecondary, cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FiDownload size={14} /> CSV
                    </button>
                    <button onClick={handlePrint}
                        style={{ padding: '10px 16px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.surface, color: colors.textSecondary, cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FiPrinter size={14} /> Print
                    </button>
                </motion.div>

                {/* Report Content */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                    style={{ background: colors.surface, borderRadius: '20px', padding: '32px', border: `1px solid ${colors.border}` }}>
                    
                    {loading ? (
                        <div style={{ padding: '60px', textAlign: 'center' }}>
                            <div style={{ width: '40px', height: '40px', border: '3px solid #334155', borderTop: '3px solid #A78BFA', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto' }} />
                        </div>
                    ) : reportData ? (
                        <>
                            <h3 style={{ fontSize: '20px', fontWeight: 700, color: colors.text, marginBottom: '24px', textTransform: 'capitalize' }}>
                                {activeReport.replace('_', ' ')} Report
                            </h3>
                            
                            {activeReport === 'active_users' && (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                                    {[
                                        { label: 'Total Users', value: reportData.totalUsers, color: '#7C3AED' },
                                        { label: 'Active Users', value: reportData.activeUsers, color: '#059669' },
                                        { label: 'Inactive Users', value: reportData.inactiveUsers, color: '#EF4444' },
                                        { label: 'Students', value: reportData.students, color: '#2563EB' },
                                        { label: 'Admins', value: reportData.admins, color: '#D97706' },
                                    ].map((item, i) => (
                                        <div key={i} style={{ padding: '20px', borderRadius: '14px', background: `${item.color}10`, border: `1px solid ${item.color}30`, textAlign: 'center' }}>
                                            <p style={{ fontSize: '32px', fontWeight: 800, color: item.color }}>{item.value}</p>
                                            <p style={{ fontSize: '13px', color: colors.textSecondary }}>{item.label}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeReport === 'quiz_stats' && (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                                    <div style={{ padding: '24px', borderRadius: '14px', background: '#0D948810', border: '1px solid #0D948830', textAlign: 'center' }}>
                                        <p style={{ fontSize: '36px', fontWeight: 800, color: '#0D9488' }}>{reportData.totalAttempts}</p>
                                        <p style={{ fontSize: '13px', color: colors.textSecondary }}>Total Quiz Attempts</p>
                                    </div>
                                    <div style={{ padding: '24px', borderRadius: '14px', background: '#2563EB10', border: '1px solid #2563EB30', textAlign: 'center' }}>
                                        <p style={{ fontSize: '36px', fontWeight: 800, color: '#2563EB' }}>{reportData.averageScore}%</p>
                                        <p style={{ fontSize: '13px', color: colors.textSecondary }}>Average Score</p>
                                    </div>
                                    {reportData.badgeDistribution?.map((b, i) => (
                                        <div key={i} style={{ padding: '24px', borderRadius: '14px', background: '#D9770610', border: '1px solid #D9770630', textAlign: 'center' }}>
                                            <p style={{ fontSize: '36px', fontWeight: 800, color: '#D97706' }}>{b.count}</p>
                                            <p style={{ fontSize: '13px', color: colors.textSecondary }}>{b.badge} Badges</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeReport === 'topic_performance' && reportData.topicPerformance && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    {reportData.topicPerformance.map((topic, i) => (
                                        <div key={i}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                                <span style={{ fontSize: '14px', fontWeight: 600, color: colors.text, textTransform: 'capitalize' }}>{topic.concept}</span>
                                                <span style={{ fontSize: '14px', fontWeight: 700, color: topic.accuracy >= 60 ? '#059669' : '#EF4444' }}>{topic.accuracy}%</span>
                                            </div>
                                            <div style={{ width: '100%', height: '8px', background: colors.border, borderRadius: '4px', overflow: 'hidden' }}>
                                                <motion.div style={{ height: '100%', borderRadius: '4px', background: topic.accuracy >= 60 ? '#059669' : '#EF4444' }}
                                                    initial={{ width: 0 }} animate={{ width: `${topic.accuracy}%` }} transition={{ duration: 0.8, delay: i * 0.1 }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '40px', color: colors.textMuted }}>
                            <FiBarChart2 size={48} style={{ marginBottom: '12px', opacity: 0.3 }} />
                            <p>Select a report type and apply filters to view data</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default Reports;