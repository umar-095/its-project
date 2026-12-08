import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    FiUser, FiSettings, FiLock, FiShield, FiMail, FiKey,
    FiSave, FiSun, FiMoon, FiCheckCircle
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import AdminNavbar from '../../components/AdminNavbar';
import { settingsAPI } from '../../services/api';
import { toast } from 'react-toastify';

const profileSections = [
    { id: 'profile', label: 'Profile', icon: <FiUser size={17} /> },
    { id: 'settings', label: 'Settings', icon: <FiSettings size={17} /> },
];

const defaultSettings = {
    siteName: 'Intelligent Tutoring System',
    maxQuestions: 30,
    enableNotifications: true,
    enableFeedback: true,
};

const AdminProfile = () => {
    const { user, updateProfile, changePassword } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [searchParams, setSearchParams] = useSearchParams();
    const requestedSection = searchParams.get('section');
    const activeSection = profileSections.some(section => section.id === requestedSection)
        ? requestedSection
        : 'profile';
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || '',
    });
    const [savingProfile, setSavingProfile] = useState(false);
    const [settings, setSettings] = useState(defaultSettings);
    const [loadingSettings, setLoadingSettings] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);
    const [settingsLoaded, setSettingsLoaded] = useState(false);
    const [settingsLoadError, setSettingsLoadError] = useState('');
    const [settingsRetry, setSettingsRetry] = useState(0);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [changingPassword, setChangingPassword] = useState(false);
    const isDark = theme === 'dark';

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        surfaceAlt: isDark ? '#0F172A' : '#F8FAFC',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
        primary: '#7C3AED',
        teal: '#0D9488',
        rose: '#EF4444',
    };

    useEffect(() => {
        setProfileData({
            name: user?.name || '',
            email: user?.email || '',
        });
    }, [user?.name, user?.email]);

    useEffect(() => {
        if (activeSection !== 'settings' || settingsLoaded) return;

        const fetchSettings = async () => {
            setLoadingSettings(true);
            setSettingsLoadError('');
            try {
                const response = await settingsAPI.get();
                if (!response.data.success) throw new Error(response.data.message || 'Could not load settings');
                setSettings({ ...defaultSettings, ...response.data.data });
                setSettingsLoaded(true);
            } catch (error) {
                const message = error.response?.data?.message || error.message || 'Failed to load settings';
                setSettingsLoadError(message);
                toast.error(message);
            } finally {
                setLoadingSettings(false);
            }
        };
        fetchSettings();
    }, [activeSection, settingsLoaded, settingsRetry]);

    const selectSection = (section) => {
        setSearchParams({ section });
    };

    const saveProfile = async (event) => {
        event.preventDefault();
        if (!profileData.name.trim()) {
            toast.error('Name cannot be empty');
            return;
        }
        if (!profileData.email.trim()) {
            toast.error('Email cannot be empty');
            return;
        }

        setSavingProfile(true);
        try {
            const response = await updateProfile({
                name: profileData.name.trim(),
                email: profileData.email.trim(),
            });
            if (!response?.success) throw new Error(response?.message || 'Could not update profile');
            toast.success('Profile updated');
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Failed to update profile');
        } finally {
            setSavingProfile(false);
        }
    };

    const saveSettings = async () => {
        if (!settings.siteName.trim()) {
            toast.error('Site name cannot be empty');
            return;
        }

        setSavingSettings(true);
        try {
            const response = await settingsAPI.update(settings);
            if (!response.data.success) throw new Error(response.data.message || 'Could not save settings');
            setSettings({ ...defaultSettings, ...response.data.data });
            toast.success('Settings saved');
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Failed to save settings');
        } finally {
            setSavingSettings(false);
        }
    };

    const submitPasswordChange = async (event) => {
        event.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }
        if (passwordData.newPassword.length < 6) {
            toast.error('New password must be at least 6 characters');
            return;
        }
        if (!passwordData.currentPassword) {
            toast.error('Enter your current password');
            return;
        }

        setChangingPassword(true);
        try {
            const response = await changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword,
            });
            if (!response?.success) throw new Error(response?.message || 'Could not change password');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            toast.success('Password changed successfully');
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Failed to change password');
        } finally {
            setChangingPassword(false);
        }
    };

    const fieldStyle = {
        width: '100%',
        padding: '11px 13px',
        borderRadius: '10px',
        border: `1px solid ${colors.border}`,
        background: colors.surfaceAlt,
        color: colors.text,
        fontSize: '13px',
        fontFamily: "'Inter', sans-serif",
        outline: 'none',
    };

    const renderProfile = () => (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <div style={{ width: '58px', height: '58px', borderRadius: '18px', background: 'linear-gradient(135deg, #7C3AED, #EC4899)', display: 'grid', placeItems: 'center', color: '#fff', fontSize: '22px', fontWeight: 800 }}>
                    {(user?.name || 'A').charAt(0).toUpperCase()}
                </div>
                <div>
                    <h2 style={{ color: colors.text, fontSize: '19px', fontWeight: 800 }}>Administrator Profile</h2>
                    <p style={{ color: colors.textSecondary, fontSize: '12px', marginTop: '3px' }}>Manage your admin account details</p>
                </div>
                <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px', borderRadius: '20px', background: '#7C3AED18', color: '#A78BFA', fontSize: '11px', fontWeight: 700 }}>
                    <FiShield size={13} /> ADMIN
                </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '20px' }}>
                <div>
                    <span style={{ display: 'block', color: colors.textSecondary, fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Username</span>
                    <div style={{ ...fieldStyle, display: 'flex', alignItems: 'center', gap: '8px', color: colors.textSecondary }}>
                        <FiUser size={14} /> {user?.username || '—'}
                    </div>
                </div>
                <div>
                    <span style={{ display: 'block', color: colors.textSecondary, fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Name</span>
                    <div style={{ ...fieldStyle, display: 'flex', alignItems: 'center', gap: '8px', color: colors.textSecondary }}>
                        {user?.name || '—'}
                    </div>
                </div>
            </div>
            <div>
                <span style={{ display: 'block', color: colors.textSecondary, fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Login email</span>
                <div style={{ ...fieldStyle, display: 'flex', alignItems: 'center', gap: '8px', color: colors.textSecondary }}>
                    <FiMail size={14} /> {user?.email || '—'}
                </div>
            </div>
        </div>
    );

    const renderSettings = () => (
        <div>
            <div style={{ marginBottom: '22px' }}>
                <h2 style={{ color: colors.text, fontSize: '19px', fontWeight: 800 }}>Account Settings</h2>
                <p style={{ color: colors.textSecondary, fontSize: '12px', marginTop: '4px' }}>Update your account details, password, and system preferences</p>
            </div>
            <form onSubmit={saveProfile} style={{ marginBottom: '28px' }}>
                <h3 style={{ color: colors.text, fontSize: '15px', fontWeight: 750, marginBottom: '14px' }}>Account details</h3>
                <label style={{ display: 'block', marginBottom: '16px' }}>
                    <span style={{ display: 'block', color: colors.textSecondary, fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Display name</span>
                    <input value={profileData.name} onChange={(event) => setProfileData({ ...profileData, name: event.target.value })} style={fieldStyle} autoComplete="name" required />
                </label>
                <label style={{ display: 'block', marginBottom: '16px' }}>
                    <span style={{ display: 'block', color: colors.textSecondary, fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Login email</span>
                    <input type="email" value={profileData.email} onChange={(event) => setProfileData({ ...profileData, email: event.target.value })} style={fieldStyle} autoComplete="email" required />
                </label>
                <button type="submit" disabled={savingProfile} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '11px 16px', border: 0, borderRadius: '10px', background: 'linear-gradient(135deg, #7C3AED, #6D28D9)', color: '#fff', fontSize: '13px', fontWeight: 700, cursor: savingProfile ? 'wait' : 'pointer', opacity: savingProfile ? 0.7 : 1 }}>
                    <FiSave size={15} /> {savingProfile ? 'Saving…' : 'Save account details'}
                </button>
            </form>
            <div style={{ borderTop: `1px solid ${colors.border}`, paddingTop: '24px', marginBottom: '28px' }}>
                {renderPassword()}
            </div>
            <div style={{ borderTop: `1px solid ${colors.border}`, paddingTop: '24px' }}>
                <h3 style={{ color: colors.text, fontSize: '15px', fontWeight: 750, marginBottom: '14px' }}>System preferences</h3>
                {loadingSettings ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: colors.textSecondary }}>Loading settings…</div>
                ) : settingsLoadError ? (
                    <div role="alert" style={{ padding: '18px', borderRadius: '12px', border: `1px solid ${colors.rose}55`, background: `${colors.rose}10`, color: colors.textSecondary, fontSize: '13px' }}>
                        <p style={{ marginBottom: '12px' }}>Settings could not be loaded: {settingsLoadError}</p>
                        <button type="button" onClick={() => setSettingsRetry((attempt) => attempt + 1)} style={{ padding: '8px 12px', border: 0, borderRadius: '8px', background: colors.primary, color: '#fff', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
                            Retry
                        </button>
                    </div>
                ) : (
                    <>
                        <label style={{ display: 'block', marginBottom: '18px' }}>
                            <span style={{ display: 'block', color: colors.textSecondary, fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>System name</span>
                            <input value={settings.siteName} onChange={(event) => setSettings({ ...settings, siteName: event.target.value })} style={fieldStyle} />
                        </label>
                        <label style={{ display: 'block', marginBottom: '18px' }}>
                            <span style={{ display: 'block', color: colors.textSecondary, fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Questions per regular quiz</span>
                            <select value={settings.maxQuestions} onChange={(event) => setSettings({ ...settings, maxQuestions: Number(event.target.value) })} style={{ ...fieldStyle, cursor: 'pointer' }}>
                                <option value={15}>15 questions</option>
                                <option value={30}>30 questions</option>
                                <option value={50}>50 questions</option>
                            </select>
                        </label>

                        <div style={{ border: `1px solid ${colors.border}`, borderRadius: '13px', padding: '4px 16px', marginBottom: '18px' }}>
                            {[
                                { key: 'enableNotifications', title: 'System notifications', description: 'Allow quiz and account notifications' },
                                { key: 'enableFeedback', title: 'Student feedback', description: 'Allow students to submit feedback' },
                            ].map((item, index) => (
                                <div key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', padding: '14px 0', borderBottom: index === 0 ? `1px solid ${colors.border}` : 'none' }}>
                                    <div>
                                        <p style={{ color: colors.text, fontSize: '13px', fontWeight: 700 }}>{item.title}</p>
                                        <p style={{ color: colors.textMuted, fontSize: '11px', marginTop: '3px' }}>{item.description}</p>
                                    </div>
                                    <button type="button" role="switch" aria-checked={settings[item.key]} aria-label={item.title}
                                        onClick={() => setSettings({ ...settings, [item.key]: !settings[item.key] })}
                                        style={{ width: '46px', height: '26px', border: 0, borderRadius: '20px', background: settings[item.key] ? '#059669' : colors.border, padding: '3px', cursor: 'pointer', flexShrink: 0 }}>
                                        <span style={{ display: 'block', width: '20px', height: '20px', borderRadius: '50%', background: '#fff', transform: settings[item.key] ? 'translateX(20px)' : 'translateX(0)', transition: 'transform 0.2s ease' }} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', padding: '14px 16px', border: `1px solid ${colors.border}`, borderRadius: '13px', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {isDark ? <FiMoon color="#A78BFA" /> : <FiSun color="#D97706" />}
                                <div>
                                    <p style={{ color: colors.text, fontSize: '13px', fontWeight: 700 }}>Admin appearance</p>
                                    <p style={{ color: colors.textMuted, fontSize: '11px', marginTop: '3px' }}>{isDark ? 'Dark mode' : 'Light mode'}</p>
                                </div>
                            </div>
                            <button type="button" onClick={toggleTheme} style={{ padding: '8px 12px', borderRadius: '9px', border: `1px solid ${colors.border}`, color: colors.text, background: colors.surfaceAlt, cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                                Switch to {isDark ? 'light' : 'dark'}
                            </button>
                        </div>

                        <button type="button" onClick={saveSettings} disabled={savingSettings} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '11px 16px', border: 0, borderRadius: '10px', background: 'linear-gradient(135deg, #0D9488, #059669)', color: '#fff', fontSize: '13px', fontWeight: 700, cursor: savingSettings ? 'wait' : 'pointer', opacity: savingSettings ? 0.7 : 1 }}>
                            <FiSave size={15} /> {savingSettings ? 'Saving…' : 'Save settings'}
                        </button>
                    </>
                )}
            </div>
        </div>
    );

    const renderPassword = () => (
        <form onSubmit={submitPasswordChange}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '22px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '13px', display: 'grid', placeItems: 'center', background: `${colors.primary}18`, color: colors.primary }}>
                    <FiKey size={20} />
                </div>
                <div>
                    <h2 style={{ color: colors.text, fontSize: '19px', fontWeight: 800 }}>Change Password</h2>
                    <p style={{ color: colors.textSecondary, fontSize: '12px', marginTop: '3px' }}>Choose a strong password for your administrator account</p>
                </div>
            </div>
            {[
                { key: 'currentPassword', label: 'Current password', autocomplete: 'current-password' },
                { key: 'newPassword', label: 'New password', autocomplete: 'new-password' },
                { key: 'confirmPassword', label: 'Confirm new password', autocomplete: 'new-password' },
            ].map(item => (
                <label key={item.key} style={{ display: 'block', marginBottom: '15px' }}>
                    <span style={{ display: 'block', color: colors.textSecondary, fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>{item.label}</span>
                    <input type="password" autoComplete={item.autocomplete} value={passwordData[item.key]}
                        onChange={(event) => setPasswordData({ ...passwordData, [item.key]: event.target.value })}
                        style={fieldStyle} required />
                </label>
            ))}
            <p style={{ color: colors.textMuted, fontSize: '11px', marginBottom: '18px' }}>Use at least 6 characters. Your current password is required to confirm this change.</p>
            <button type="submit" disabled={changingPassword} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '11px 16px', border: 0, borderRadius: '10px', background: 'linear-gradient(135deg, #7C3AED, #6D28D9)', color: '#fff', fontSize: '13px', fontWeight: 700, cursor: changingPassword ? 'wait' : 'pointer', opacity: changingPassword ? 0.7 : 1 }}>
                <FiLock size={15} /> {changingPassword ? 'Updating…' : 'Update password'}
            </button>
        </form>
    );

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <AdminNavbar />
            <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '34px 24px 54px' }}>
                <div style={{ marginBottom: '26px' }}>
                    <p style={{ color: colors.teal, fontSize: '11px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '6px' }}>Admin account</p>
                    <h1 style={{ color: colors.text, fontSize: '28px', fontWeight: 800 }}>Profile & Settings</h1>
                    <p style={{ color: colors.textSecondary, fontSize: '13px', marginTop: '5px' }}>Manage your profile, system preferences, and account security in one place.</p>
                </div>

                <div style={{ display: 'flex', gap: '18px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <nav aria-label="Admin profile sections" style={{ flex: '0 0 230px', background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '16px', padding: '8px' }}>
                        {profileSections.map(section => (
                            <button key={section.id} onClick={() => selectSection(section.id)}
                                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', border: 0, borderRadius: '10px', marginBottom: '3px', background: activeSection === section.id ? `${colors.primary}18` : 'transparent', color: activeSection === section.id ? (isDark ? '#C4B5FD' : colors.primary) : colors.textSecondary, cursor: 'pointer', textAlign: 'left', fontSize: '13px', fontWeight: activeSection === section.id ? 700 : 500 }}>
                                {section.icon} {section.label}
                            </button>
                        ))}
                        <div style={{ borderTop: `1px solid ${colors.border}`, margin: '8px 4px', paddingTop: '10px', display: 'flex', alignItems: 'center', gap: '8px', color: colors.textMuted, fontSize: '11px' }}>
                            <FiCheckCircle size={14} color="#059669" /> Admin account active
                        </div>
                    </nav>

                    <section style={{ flex: '1 1 500px', minWidth: 0, background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '16px', padding: '26px', boxShadow: '0 12px 30px rgba(15,23,42,0.06)' }}>
                        {activeSection === 'profile' && renderProfile()}
                        {activeSection === 'settings' && renderSettings()}
                    </section>
                </div>
            </main>
        </div>
    );
};

export default AdminProfile;
