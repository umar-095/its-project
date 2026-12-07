import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
    FiBarChart2, FiUsers, FiActivity, FiTarget,
    FiTrendingUp, FiDownload, FiCalendar, FiPrinter, FiSearch,
    FiChevronDown, FiCheck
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
    const [generatedAt, setGeneratedAt] = useState(null);
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [userSearch, setUserSearch] = useState('');
    const [reportUsers, setReportUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [usersLoading, setUsersLoading] = useState(false);
    const userPickerRef = useRef(null);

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
        const fetchReportUsers = async () => {
            setUsersLoading(true);
            try {
                const response = await adminAPI.getReportUsers();
                if (response.data.success) setReportUsers(response.data.data.users);
            } catch (error) {
                toast.error('Failed to load users for reports');
            } finally {
                setUsersLoading(false);
            }
        };
        fetchReportUsers();
    }, []);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (userPickerRef.current && !userPickerRef.current.contains(event.target)) {
                setUserDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    const fetchReport = useCallback(async (userIdOverride) => {
        setLoading(true);
        setReportData(null);
        setGeneratedAt(null);
        try {
            const userId = userIdOverride !== undefined ? userIdOverride : selectedUser?._id;
            const response = await adminAPI.getReport({
                reportType: activeReport,
                startDate: startDate || undefined,
                endDate: endDate || undefined,
                userId: userId || undefined,
            });
            if (!response.data.success) throw new Error(response.data.message || 'Report request failed');
            setReportData(response.data.data.report);
            setGeneratedAt(response.data.data.generatedAt);
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Failed to load report');
        } finally {
            setLoading(false);
        }
    }, [activeReport, endDate, selectedUser, startDate]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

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
        } else if (activeReport === 'quiz_stats') {
            csv = 'Metric,Value\n';
            csv += `User,${selectedUser?.name || 'All users'}\n`;
            csv += `Quiz Attempts,${reportData.totalAttempts}\n`;
            csv += `Average Score,${reportData.averageScore}%\n`;
            csv += '\nBadge,Count\n';
            reportData.badgeDistribution?.forEach(item => {
                csv += `${item.badge},${item.count}\n`;
            });
        } else {
            csv = 'User,Topic,Accuracy,Questions,Correct Answers\n';
            reportData.topicPerformance?.forEach(topic => {
                csv += `"${selectedUser?.name || 'All users'}","${topic.concept}",${topic.accuracy}%,${topic.totalQuestions},${topic.correctAnswers}\n`;
            });
        }
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeReport}_${selectedUser?.name?.replace(/[^a-z0-9-_]/gi, '_') || 'all_users'}_report.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const filteredReportUsers = reportUsers.filter(user => {
        const search = userSearch.trim().toLowerCase();
        return !search || `${user.name} ${user.email}`.toLowerCase().includes(search);
    });
    const topicPerformance = reportData?.topicPerformance || [];
    const topicQuestionCount = topicPerformance.reduce((total, topic) => total + topic.totalQuestions, 0);
    const topicCorrectCount = topicPerformance.reduce((total, topic) => total + topic.correctAnswers, 0);
    const topicOverallAccuracy = topicQuestionCount
        ? Math.round((topicCorrectCount / topicQuestionCount) * 100)
        : 0;

    const selectReportUser = (user) => {
        setSelectedUser(user);
        setUserSearch('');
        setUserDropdownOpen(false);
    };

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <AdminNavbar />
            
            <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '32px 24px 48px' }}>
                
                <motion.div className="admin-report-title" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #0D9488, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 25px rgba(13,148,136,0.4)' }}>
                            <FiBarChart2 size={24} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '28px', fontWeight: 800, color: colors.text, marginBottom: '2px' }}>System Reports</h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>Clear, user-specific learning analytics and system insights</p>
                        </div>
                    </div>
                </motion.div>

                {/* Report Type Tabs */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="admin-report-controls"
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                    {reportTypes.map((type) => (
                        <button key={type.id} onClick={() => {
                            setActiveReport(type.id);
                            const showUserPicker = type.id !== 'active_users';
                            setUserSearch('');
                            setUserDropdownOpen(showUserPicker);
                        }}
                            style={{
                                padding: '18px 20px', borderRadius: '16px', border: `1px solid ${activeReport === type.id ? type.color : colors.border}`,
                                background: activeReport === type.id ? `${type.color}12` : colors.surface,
                                color: activeReport === type.id ? type.color : colors.textSecondary,
                                cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 700,
                                display: 'flex', alignItems: 'center', gap: '12px', transition: 'all 0.2s ease',
                                boxShadow: activeReport === type.id ? `0 8px 24px ${type.color}18` : '0 4px 14px rgba(15,23,42,0.04)',
                            }}>
                            <span style={{ width: '38px', height: '38px', borderRadius: '12px', display: 'grid', placeItems: 'center', background: `${type.color}18` }}>
                                {type.icon}
                            </span>
                            <span style={{ textAlign: 'left' }}>
                                <span style={{ display: 'block' }}>{type.label}</span>
                                <span style={{ display: 'block', marginTop: '3px', fontSize: '11px', fontWeight: 500, color: colors.textMuted }}>
                                    {type.id === 'active_users' ? 'Account overview' : type.id === 'quiz_stats' ? 'Attempts and scores' : 'Accuracy by topic'}
                                </span>
                            </span>
                        </button>
                    ))}
                </motion.div>

                {/* Report filters */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                    className="admin-report-controls"
                    style={{ background: colors.surface, borderRadius: '18px', border: `1px solid ${colors.border}`, padding: '20px', marginBottom: '20px', boxShadow: '0 10px 28px rgba(15,23,42,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                        <FiCalendar size={16} color={colors.teal} />
                        <span style={{ color: colors.text, fontSize: '13px', fontWeight: 700 }}>Report filters</span>
                        <span style={{ color: colors.textMuted, fontSize: '12px' }}>Choose a user and reporting period</span>
                    </div>
                    <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'end' }}>
                    {activeReport !== 'active_users' && (
                        <div ref={userPickerRef} style={{ position: 'relative', minWidth: '270px', flex: '1 1 270px' }}>
                            <label htmlFor="report-user-search" style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.textSecondary, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>User</label>
                            <div style={{ position: 'relative' }}>
                            <input
                                id="report-user-search"
                                type="text"
                                role="combobox"
                                aria-expanded={userDropdownOpen}
                                aria-controls="report-user-options"
                                value={userDropdownOpen ? userSearch : selectedUser ? `${selectedUser.name} · ${selectedUser.email}` : 'All users'}
                                readOnly={!userDropdownOpen}
                                onFocus={() => { setUserSearch(''); setUserDropdownOpen(true); }}
                                onClick={() => { if (!userDropdownOpen) { setUserSearch(''); setUserDropdownOpen(true); } }}
                                onChange={(e) => setUserSearch(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Escape') setUserDropdownOpen(false); }}
                                placeholder="Search by name or email"
                                aria-label="Search and select a report user"
                                style={{ width: '100%', padding: '11px 40px 11px 40px', borderRadius: '12px', border: `1px solid ${userDropdownOpen ? colors.teal : colors.border}`, background: colors.bg, color: colors.text, fontSize: '13px', fontFamily: "'Inter', sans-serif", outline: 'none' }}
                            />
                            <FiSearch size={16} color={colors.textMuted} style={{ position: 'absolute', left: '13px', top: '12px', pointerEvents: 'none' }} />
                            <FiChevronDown size={16} color={colors.textMuted} style={{ position: 'absolute', right: '13px', top: '12px', pointerEvents: 'none' }} />
                            {userDropdownOpen && (
                                <div id="report-user-options" role="listbox" style={{ position: 'relative', width: '100%', maxHeight: '300px', overflowY: 'auto', marginTop: '7px', padding: '6px', borderRadius: '14px', border: `1px solid ${colors.border}`, background: colors.surface, boxShadow: '0 12px 28px rgba(15,23,42,0.16)' }}>
                                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => selectReportUser(null)}
                                        style={{ width: '100%', padding: '10px 12px', textAlign: 'left', border: 'none', borderRadius: '9px', background: !selectedUser ? `${colors.teal}14` : 'transparent', color: colors.text, cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <span><strong>All users</strong><small style={{ display: 'block', marginTop: '2px', color: colors.textMuted }}>System-wide report</small></span>
                                        {!selectedUser && <FiCheck color={colors.teal} />}
                                    </button>
                                    <div style={{ height: '1px', background: colors.border, margin: '5px 4px' }} />
                                    {usersLoading ? (
                                        <p style={{ padding: '14px', textAlign: 'center', color: colors.textMuted, fontSize: '12px' }}>Loading users…</p>
                                    ) : filteredReportUsers.length ? filteredReportUsers.map(user => (
                                        <button key={user._id} type="button" role="option" aria-selected={selectedUser?._id === user._id}
                                            onMouseDown={(e) => e.preventDefault()} onClick={() => selectReportUser(user)}
                                            style={{ width: '100%', padding: '10px 12px', textAlign: 'left', border: 'none', borderRadius: '9px', background: selectedUser?._id === user._id ? `${colors.teal}14` : 'transparent', color: colors.text, cursor: 'pointer', fontFamily: "'Inter', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                            <span style={{ minWidth: 0 }}>
                                                <strong style={{ display: 'block', fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name || 'Unnamed user'}</strong>
                                                <small style={{ display: 'block', marginTop: '2px', color: colors.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email} · {user.role}</small>
                                            </span>
                                            {selectedUser?._id === user._id && <FiCheck color={colors.teal} />}
                                        </button>
                                    )) : (
                                        <p style={{ padding: '14px', textAlign: 'center', color: colors.textMuted, fontSize: '12px' }}>No matching users found</p>
                                    )}
                                </div>
                            )}
                            </div>
                        </div>
                    )}
                    <label style={{ minWidth: '155px', flex: '1 1 155px' }}>
                        <span style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.textSecondary, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>From</span>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                            style={{ width: '100%', padding: '11px 12px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: '13px', fontFamily: "'Inter', sans-serif", outline: 'none' }} />
                    </label>
                    <label style={{ minWidth: '155px', flex: '1 1 155px' }}>
                        <span style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.textSecondary, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>To</span>
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                            style={{ width: '100%', padding: '11px 12px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: '13px', fontFamily: "'Inter', sans-serif", outline: 'none' }} />
                    </label>
                    <button onClick={() => fetchReport()} disabled={loading}
                        style={{ padding: '12px 18px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #0D9488, #059669)', color: '#fff', cursor: loading ? 'wait' : 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '13px', fontWeight: 700, boxShadow: '0 8px 18px rgba(13,148,136,0.22)', opacity: loading ? 0.7 : 1 }}>
                        {loading ? 'Updating…' : 'Apply filters'}
                    </button>
                    <button onClick={handleExportCSV} disabled={!reportData}
                        style={{ padding: '12px 14px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.surface, color: colors.textSecondary, cursor: reportData ? 'pointer' : 'not-allowed', fontFamily: "'Inter', sans-serif", fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', opacity: reportData ? 1 : 0.5 }}>
                        <FiDownload size={14} /> Export
                    </button>
                    <button onClick={handlePrint}
                        style={{ padding: '12px 14px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.surface, color: colors.textSecondary, cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FiPrinter size={14} /> Print
                    </button>
                    </div>
                </motion.div>

                {/* Report Content */}
                <motion.div className="admin-report-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                    style={{ background: colors.surface, borderRadius: '20px', border: `1px solid ${colors.border}`, overflow: 'hidden', boxShadow: '0 16px 42px rgba(15,23,42,0.07)' }}>
                    <div style={{ padding: '24px 28px', borderBottom: `1px solid ${colors.border}`, background: isDark ? 'linear-gradient(110deg, rgba(13,148,136,0.10), rgba(124,58,237,0.08))' : 'linear-gradient(110deg, #F0FDFA, #F5F3FF)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                        <div>
                            <p style={{ color: colors.teal, fontSize: '11px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '5px' }}>Analytics report</p>
                            <h2 style={{ color: colors.text, fontSize: '22px', fontWeight: 800, textTransform: 'capitalize' }}>
                                {reportTypes.find(type => type.id === activeReport)?.label}
                            </h2>
                            <p style={{ color: colors.textSecondary, fontSize: '13px', marginTop: '5px' }}>
                                {activeReport !== 'active_users' && selectedUser ? `Individual report · ${selectedUser.name}` : 'System-wide report'}
                                {' · '}
                                {startDate && endDate ? `${startDate} to ${endDate}` : 'All available dates'}
                            </p>
                        </div>
                        <div style={{ padding: '8px 12px', borderRadius: '10px', background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textSecondary, fontSize: '11px', fontWeight: 600 }}>
                            {generatedAt ? `Generated ${new Date(generatedAt).toLocaleString()}` : 'Report preview'}
                        </div>
                    </div>

                    <div style={{ padding: '26px 28px' }}>
                        {loading ? (
                            <div style={{ padding: '58px 20px', textAlign: 'center' }}>
                                <div style={{ width: '40px', height: '40px', border: '3px solid #334155', borderTop: '3px solid #0D9488', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
                                <p style={{ color: colors.textSecondary, fontSize: '13px' }}>Preparing report data…</p>
                            </div>
                        ) : reportData ? (
                            <>
                                {activeReport === 'active_users' && (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '14px' }}>
                                        {[
                                            { label: 'Total Users', value: reportData.totalUsers, color: '#7C3AED', icon: <FiUsers size={18} /> },
                                            { label: 'Active Users', value: reportData.activeUsers, color: '#059669', icon: <FiActivity size={18} /> },
                                            { label: 'Inactive Users', value: reportData.inactiveUsers, color: '#EF4444', icon: <FiUsers size={18} /> },
                                            { label: 'Students', value: reportData.students, color: '#2563EB', icon: <FiUsers size={18} /> },
                                            { label: 'Admins', value: reportData.admins, color: '#D97706', icon: <FiTarget size={18} /> },
                                        ].map(item => (
                                            <div key={item.label} style={{ padding: '20px', borderRadius: '15px', background: colors.bg, border: `1px solid ${colors.border}` }}>
                                                <div style={{ width: '36px', height: '36px', borderRadius: '11px', display: 'grid', placeItems: 'center', background: `${item.color}18`, color: item.color, marginBottom: '17px' }}>{item.icon}</div>
                                                <p style={{ color: colors.text, fontSize: '28px', fontWeight: 800, lineHeight: 1.1 }}>{item.value}</p>
                                                <p style={{ color: colors.textSecondary, fontSize: '12px', marginTop: '6px' }}>{item.label}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {activeReport === 'quiz_stats' && (
                                    <>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '22px' }}>
                                            {[
                                                { label: 'Quiz attempts', value: reportData.totalAttempts, color: '#0D9488', icon: <FiActivity size={20} />, detail: selectedUser ? 'For selected user' : 'Across all users' },
                                                { label: 'Average score', value: `${reportData.averageScore}%`, color: '#2563EB', icon: <FiTrendingUp size={20} />, detail: 'Mean score per completed attempt' },
                                            ].map(item => (
                                                <div key={item.label} style={{ padding: '22px', borderRadius: '16px', background: `linear-gradient(135deg, ${item.color}12, ${item.color}05)`, border: `1px solid ${item.color}30`, display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                    <div style={{ width: '48px', height: '48px', flexShrink: 0, borderRadius: '14px', display: 'grid', placeItems: 'center', background: `${item.color}18`, color: item.color }}>{item.icon}</div>
                                                    <div>
                                                        <p style={{ color: colors.textSecondary, fontSize: '12px', fontWeight: 600 }}>{item.label}</p>
                                                        <p style={{ color: item.color, fontSize: '30px', fontWeight: 800, lineHeight: 1.2 }}>{item.value}</p>
                                                        <p style={{ color: colors.textMuted, fontSize: '11px', marginTop: '3px' }}>{item.detail}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div style={{ border: `1px solid ${colors.border}`, borderRadius: '15px', overflow: 'hidden' }}>
                                            <div style={{ padding: '15px 18px', background: colors.bg, borderBottom: `1px solid ${colors.border}` }}>
                                                <h3 style={{ color: colors.text, fontSize: '14px', fontWeight: 700 }}>Badge distribution</h3>
                                                <p style={{ color: colors.textMuted, fontSize: '11px', marginTop: '3px' }}>Badges earned across completed quiz attempts</p>
                                            </div>
                                            {reportData.badgeDistribution?.length ? reportData.badgeDistribution.map((item, index) => {
                                                const badgeColor = ['#059669', '#D97706', '#2563EB'][index % 3];
                                                return (
                                                    <div key={item.badge} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 18px', borderBottom: index < reportData.badgeDistribution.length - 1 ? `1px solid ${colors.border}` : 'none' }}>
                                                        <span style={{ color: colors.text, fontSize: '13px', fontWeight: 600 }}>{item.badge}</span>
                                                        <span style={{ padding: '4px 10px', borderRadius: '20px', color: badgeColor, background: `${badgeColor}18`, fontSize: '12px', fontWeight: 700 }}>{item.count}</span>
                                                    </div>
                                                );
                                            }) : <p style={{ color: colors.textMuted, padding: '18px', fontSize: '13px' }}>No badge data for this report period.</p>}
                                        </div>
                                    </>
                                )}

                                {activeReport === 'topic_performance' && (
                                    <>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '14px', marginBottom: '22px' }}>
                                            {[
                                                { label: 'Topics assessed', value: topicPerformance.length, color: '#7C3AED' },
                                                { label: 'Questions answered', value: topicQuestionCount, color: '#0D9488' },
                                                { label: 'Overall accuracy', value: `${topicOverallAccuracy}%`, color: topicOverallAccuracy >= 60 ? '#059669' : '#D97706' },
                                            ].map(item => (
                                                <div key={item.label} style={{ padding: '18px 20px', borderRadius: '14px', background: colors.bg, border: `1px solid ${colors.border}` }}>
                                                    <p style={{ color: colors.textSecondary, fontSize: '12px', fontWeight: 600 }}>{item.label}</p>
                                                    <p style={{ color: item.color, fontSize: '26px', fontWeight: 800, marginTop: '7px' }}>{item.value}</p>
                                                </div>
                                            ))}
                                        </div>
                                        {topicPerformance.length ? (
                                            <div style={{ border: `1px solid ${colors.border}`, borderRadius: '15px', overflow: 'hidden' }}>
                                                <div className="admin-report-topic-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(150px, 1.1fr) minmax(160px, 2fr) 100px 100px', gap: '14px', padding: '12px 18px', background: colors.bg, borderBottom: `1px solid ${colors.border}`, color: colors.textMuted, fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                    <span>Topic</span><span>Accuracy</span><span style={{ textAlign: 'right' }}>Questions</span><span style={{ textAlign: 'right' }}>Correct</span>
                                                </div>
                                                {topicPerformance.map((topic, index) => (
                                                    <div key={topic.concept} className="admin-report-topic-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(150px, 1.1fr) minmax(160px, 2fr) 100px 100px', gap: '14px', alignItems: 'center', padding: '15px 18px', borderBottom: index < topicPerformance.length - 1 ? `1px solid ${colors.border}` : 'none' }}>
                                                        <span style={{ color: colors.text, fontSize: '13px', fontWeight: 700, textTransform: 'capitalize' }}>{topic.concept}</span>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                            <div style={{ height: '8px', flex: 1, background: colors.border, borderRadius: '10px', overflow: 'hidden' }}>
                                                                <motion.div style={{ height: '100%', borderRadius: '10px', background: topic.accuracy >= 60 ? '#059669' : '#EF4444' }} initial={{ width: 0 }} animate={{ width: `${topic.accuracy}%` }} transition={{ duration: 0.7, delay: index * 0.05 }} />
                                                            </div>
                                                            <strong style={{ minWidth: '42px', color: topic.accuracy >= 60 ? '#059669' : '#EF4444', fontSize: '12px', textAlign: 'right' }}>{topic.accuracy}%</strong>
                                                        </div>
                                                        <span style={{ color: colors.textSecondary, fontSize: '12px', textAlign: 'right' }}>{topic.totalQuestions}</span>
                                                        <span style={{ color: colors.textSecondary, fontSize: '12px', textAlign: 'right' }}>{topic.correctAnswers}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div style={{ padding: '36px 20px', border: `1px dashed ${colors.border}`, borderRadius: '15px', textAlign: 'center' }}>
                                                <FiTarget size={28} color={colors.textMuted} style={{ marginBottom: '8px' }} />
                                                <p style={{ color: colors.text, fontSize: '14px', fontWeight: 700 }}>No topic results found</p>
                                                <p style={{ color: colors.textMuted, fontSize: '12px', marginTop: '4px' }}>Try another user or reporting period.</p>
                                            </div>
                                        )}
                                    </>
                                )}
                            </>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '40px', color: colors.textMuted }}>
                                <FiBarChart2 size={40} style={{ marginBottom: '12px', opacity: 0.4 }} />
                                <p style={{ color: colors.text, fontSize: '14px', fontWeight: 700 }}>No report data available</p>
                                <p style={{ fontSize: '12px', marginTop: '5px' }}>Adjust the filters and try again.</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Reports;