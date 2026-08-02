import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiSettings, FiSave, FiGlobe, FiBell } from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import AdminNavbar from '../../components/AdminNavbar';
import { settingsAPI } from '../../services/api';
import { toast } from 'react-toastify';

const Settings = () => {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === 'dark';
    const [loading, setLoading] = useState(true);

    const [settings, setSettings] = useState({
        siteName: 'Intelligent Tutoring System',
        maxQuestions: 30,
        enableNotifications: true,
        enableFeedback: true,
    });

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await settingsAPI.get();
            if (response.data.success) {
                setSettings(response.data.data);
            }
        } catch (error) {
            console.log('Loading settings...');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            await settingsAPI.update(settings);
            toast.success('Settings saved successfully!');
        } catch (error) {
            toast.error('Failed to save settings');
        }
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', background: colors.bg }}>
                <AdminNavbar />
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                    <div style={{ width: '40px', height: '40px', border: '3px solid #334155', borderTop: '3px solid #A78BFA', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <AdminNavbar />
            <div style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 24px 48px' }}>
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '28px', fontWeight: 800, color: colors.text }}>Settings</h1>
                    <p style={{ fontSize: '14px', color: colors.textSecondary }}>System configuration</p>
                </motion.div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {/* Site Name */}
                    <div style={{ background: colors.surface, borderRadius: '18px', padding: '22px 24px', border: `1px solid ${colors.border}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                            <FiGlobe size={18} color="#7C3AED" />
                            <h3 style={{ fontSize: '15px', fontWeight: 700, color: colors.text }}>Site Name</h3>
                        </div>
                        <input type="text" value={settings.siteName} onChange={(e) => setSettings({...settings, siteName: e.target.value})}
                            style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: '14px', fontFamily: "'Inter', sans-serif", outline: 'none' }} />
                    </div>

                    {/* Max Questions */}
                    <div style={{ background: colors.surface, borderRadius: '18px', padding: '22px 24px', border: `1px solid ${colors.border}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                            <FiSettings size={18} color="#0D9488" />
                            <h3 style={{ fontSize: '15px', fontWeight: 700, color: colors.text }}>Max Questions Per Quiz</h3>
                        </div>
                        <select value={settings.maxQuestions} onChange={(e) => setSettings({...settings, maxQuestions: Number(e.target.value)})}
                            style={{ padding: '12px 16px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: '14px', fontFamily: "'Inter', sans-serif", outline: 'none', cursor: 'pointer' }}>
                            <option value={15}>15 Questions</option>
                            <option value={30}>30 Questions</option>
                            <option value={50}>50 Questions</option>
                        </select>
                    </div>

                    {/* Toggles */}
                    <div style={{ background: colors.surface, borderRadius: '18px', padding: '22px 24px', border: `1px solid ${colors.border}` }}>
                        {[
                            { label: 'Enable Notifications', key: 'enableNotifications' },
                            { label: 'Enable Feedback', key: 'enableFeedback' },
                        ].map((item) => (
                            <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${colors.border}` }}>
                                <span style={{ fontSize: '14px', color: colors.text }}>{item.label}</span>
                                <button onClick={() => setSettings({...settings, [item.key]: !settings[item.key]})}
                                    style={{ width: '48px', height: '26px', borderRadius: '13px', border: 'none', cursor: 'pointer', background: settings[item.key] ? '#059669' : '#334155', position: 'relative' }}>
                                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: settings[item.key] ? '25px' : '3px', transition: 'all 0.3s ease' }} />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Dark Mode */}
                    <div style={{ background: colors.surface, borderRadius: '18px', padding: '22px 24px', border: `1px solid ${colors.border}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '14px', color: colors.text }}>🌓 Dark Mode</span>
                            <button onClick={toggleTheme}
                                style={{ width: '48px', height: '26px', borderRadius: '13px', border: 'none', cursor: 'pointer', background: isDark ? '#059669' : '#334155', position: 'relative' }}>
                                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: isDark ? '25px' : '3px' }} />
                            </button>
                        </div>
                    </div>

                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSave}
                        style={{ padding: '14px 28px', background: 'linear-gradient(135deg, #7C3AED, #EC4899)', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <FiSave size={18} /> Save Settings
                    </motion.button>
                </div>
            </div>
        </div>
    );
};

export default Settings;