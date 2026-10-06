import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiArrowLeft, FiLock, FiGlobe, FiSave, FiRefreshCw,
    FiLogOut, FiEye, FiEyeOff, FiTrash2, FiSettings,
    FiUser
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { toast } from 'react-toastify';

const Settings = () => {
    const navigate = useNavigate();
    const { user, updateProfile, changePassword, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === 'dark';
    const [saving, setSaving] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [updatingPassword, setUpdatingPassword] = useState(false);
    
    // User profile settings
    const [profileSettings, setProfileSettings] = useState({
        name: '',
        email: '',
    });
    
    // Password change data
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        surfaceAlt: isDark ? '#0F172A' : '#F1F5F9',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
        primary: '#2563EB',
        teal: '#0D9488',
        gold: '#D97706',
        rose: '#EC4899',
    };

    // Load user profile data
    useEffect(() => {
        if (user) {
            setProfileSettings({
                name: user.name || '',
                email: user.email || '',
            });
        }
    }, [user]);

    // ============================================================
    // UPDATE PROFILE (Name & Email)
    // ============================================================
    const handleUpdateProfile = async () => {
        if (!profileSettings.name.trim()) {
            toast.error('Name cannot be empty');
            return;
        }
        if (!profileSettings.email.trim()) {
            toast.error('Email cannot be empty');
            return;
        }

        setSaving(true);
        try {
            await updateProfile({
                name: profileSettings.name.trim(),
                email: profileSettings.email.trim(),
            });
            toast.success('Profile updated successfully! ✅');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    // ============================================================
    // CHANGE PASSWORD
    // ============================================================
    const handleChangePassword = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }
        if (passwordData.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        if (!passwordData.currentPassword) {
            toast.error('Please enter your current password');
            return;
        }

        setUpdatingPassword(true);
        try {
            await changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword,
            });
            toast.success('Password changed successfully! 🔒');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to change password');
        } finally {
            setUpdatingPassword(false);
        }
    };

    const handleLogout = () => {
        logout();
        toast.success('Logged out');
        navigate('/login');
    };

    return (
        <div style={{ minHeight: '100vh', background: colors.bg, transition: 'background 0.4s ease' }}>
            <Navbar />
            
            <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '28px 24px 48px' }}>
                
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '16px',
                        marginBottom: '32px',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/dashboard')}
                            style={{
                                background: colors.surface,
                                border: `1px solid ${colors.border}`,
                                borderRadius: '12px',
                                padding: '10px 14px',
                                cursor: 'pointer',
                                color: colors.textSecondary,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontFamily: "'Inter', sans-serif",
                            }}
                        >
                            <FiArrowLeft size={18} /> Back
                        </motion.button>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '14px',
                            background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(37,99,235,0.3)',
                        }}>
                            <FiSettings size={22} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '26px', fontWeight: 800, color: colors.text, letterSpacing: '-0.5px' }}>
                                Settings
                            </h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                                Manage your account preferences
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* ============================================================ */}
                {/* SECTION 1: PROFILE INFORMATION */}
                {/* ============================================================ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '20px',
                        padding: '24px 28px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '20px',
                    }}
                >
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '20px',
                        paddingBottom: '12px',
                        borderBottom: `1px solid ${colors.border}`,
                    }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '10px',
                            background: 'rgba(37,99,235,0.15)',
                            color: colors.primary,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <FiUser size={18} />
                        </div>
                        <h3 style={{ fontSize: '17px', fontWeight: 700, color: colors.text }}>
                            Profile Information
                        </h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '12px',
                        }}>
                            <div>
                                <p style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>Full Name</p>
                                <p style={{ fontSize: '12px', color: colors.textMuted }}>Your display name</p>
                            </div>
                            <input
                                type="text"
                                value={profileSettings.name}
                                onChange={(e) => setProfileSettings({ ...profileSettings, name: e.target.value })}
                                style={{
                                    padding: '8px 14px',
                                    borderRadius: '10px',
                                    border: `1px solid ${colors.border}`,
                                    background: colors.surfaceAlt,
                                    color: colors.text,
                                    fontSize: '14px',
                                    fontFamily: "'Inter', sans-serif",
                                    minWidth: '250px',
                                    outline: 'none',
                                    transition: 'border-color 0.3s ease',
                                }}
                                onFocus={(e) => e.currentTarget.style.borderColor = colors.primary}
                                onBlur={(e) => e.currentTarget.style.borderColor = colors.border}
                            />
                        </div>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '12px',
                        }}>
                            <div>
                                <p style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>Email Address</p>
                                <p style={{ fontSize: '12px', color: colors.textMuted }}>Your login email</p>
                            </div>
                            <input
                                type="email"
                                value={profileSettings.email}
                                onChange={(e) => setProfileSettings({ ...profileSettings, email: e.target.value })}
                                style={{
                                    padding: '8px 14px',
                                    borderRadius: '10px',
                                    border: `1px solid ${colors.border}`,
                                    background: colors.surfaceAlt,
                                    color: colors.text,
                                    fontSize: '14px',
                                    fontFamily: "'Inter', sans-serif",
                                    minWidth: '250px',
                                    outline: 'none',
                                    transition: 'border-color 0.3s ease',
                                }}
                                onFocus={(e) => e.currentTarget.style.borderColor = colors.primary}
                                onBlur={(e) => e.currentTarget.style.borderColor = colors.border}
                            />
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleUpdateProfile}
                            disabled={saving}
                            style={{
                                alignSelf: 'flex-end',
                                padding: '10px 24px',
                                background: 'linear-gradient(135deg, #2563EB, #0D9488)',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '10px',
                                fontSize: '14px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                opacity: saving ? 0.6 : 1,
                            }}
                        >
                            {saving ? (
                                <><FiRefreshCw size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> Updating...</>
                            ) : (
                                <><FiSave size={16} /> Update Profile</>
                            )}
                        </motion.button>
                    </div>
                </motion.div>

                {/* ============================================================ */}
                {/* SECTION 2: CHANGE PASSWORD */}
                {/* ============================================================ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '20px',
                        padding: '24px 28px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '20px',
                    }}
                >
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '20px',
                        paddingBottom: '12px',
                        borderBottom: `1px solid ${colors.border}`,
                    }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '10px',
                            background: 'rgba(239,68,68,0.15)',
                            color: '#EF4444',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <FiLock size={18} />
                        </div>
                        <h3 style={{ fontSize: '17px', fontWeight: 700, color: colors.text }}>
                            Change Password
                        </h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {[
                            { key: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
                            { key: 'newPassword', label: 'New Password', placeholder: 'Enter new password' },
                            { key: 'confirmPassword', label: 'Confirm Password', placeholder: 'Confirm new password' },
                        ].map((field) => (
                            <div key={field.key} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '12px',
                            }}>
                                <p style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>
                                    {field.label}
                                </p>
                                <div style={{ position: 'relative', minWidth: '250px' }}>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={passwordData[field.key] || ''}
                                        onChange={(e) => setPasswordData({ ...passwordData, [field.key]: e.target.value })}
                                        placeholder={field.placeholder}
                                        style={{
                                            width: '100%',
                                            padding: '8px 40px 8px 14px',
                                            borderRadius: '10px',
                                            border: `1px solid ${colors.border}`,
                                            background: colors.surfaceAlt,
                                            color: colors.text,
                                            fontSize: '14px',
                                            fontFamily: "'Inter', sans-serif",
                                            outline: 'none',
                                            transition: 'border-color 0.3s ease',
                                        }}
                                        onFocus={(e) => e.currentTarget.style.borderColor = colors.primary}
                                        onBlur={(e) => e.currentTarget.style.borderColor = colors.border}
                                    />
                                    <button
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={{
                                            position: 'absolute',
                                            right: '10px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'none',
                                            border: 'none',
                                            color: colors.textMuted,
                                            cursor: 'pointer',
                                            padding: '4px',
                                        }}
                                    >
                                        {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                    </button>
                                </div>
                            </div>
                        ))}
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleChangePassword}
                            disabled={updatingPassword}
                            style={{
                                alignSelf: 'flex-end',
                                padding: '10px 24px',
                                background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '10px',
                                fontSize: '14px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                marginTop: '8px',
                                opacity: updatingPassword ? 0.6 : 1,
                            }}
                        >
                            {updatingPassword ? (
                                <><FiRefreshCw size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> Updating...</>
                            ) : (
                                <><FiLock size={16} /> Change Password</>
                            )}
                        </motion.button>
                    </div>
                </motion.div>

                {/* ============================================================ */}
                {/* SECTION 3: PREFERENCES (Dark Mode Only) */}
                {/* ============================================================ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                        background: colors.surface,
                        borderRadius: '20px',
                        padding: '24px 28px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '24px',
                    }}
                >
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '20px',
                        paddingBottom: '12px',
                        borderBottom: `1px solid ${colors.border}`,
                    }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '10px',
                            background: 'rgba(217,119,6,0.15)',
                            color: colors.gold,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <FiGlobe size={18} />
                        </div>
                        <h3 style={{ fontSize: '17px', fontWeight: 700, color: colors.text }}>
                            Preferences
                        </h3>
                    </div>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                    }}>
                        <div>
                            <p style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>Dark Mode</p>
                            <p style={{ fontSize: '12px', color: colors.textMuted }}>
                                Switch between light and dark themes
                            </p>
                        </div>
                        <button
                            onClick={toggleTheme}
                            style={{
                                width: '52px',
                                height: '28px',
                                borderRadius: '14px',
                                border: 'none',
                                cursor: 'pointer',
                                background: isDark ? colors.teal : colors.border,
                                transition: 'all 0.3s ease',
                                position: 'relative',
                                flexShrink: 0,
                            }}
                        >
                            <div style={{
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                background: '#FFFFFF',
                                position: 'absolute',
                                top: '3px',
                                left: isDark ? '27px' : '3px',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '10px',
                            }}>
                                {isDark ? '🌙' : '☀️'}
                            </div>
                        </button>
                    </div>
                </motion.div>

                {/* ============================================================ */}
                {/* SECTION 4: ACCOUNT ACTIONS */}
                {/* ============================================================ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    style={{
                        display: 'flex',
                        gap: '12px',
                        flexWrap: 'wrap',
                    }}
                >
                    <button
                        onClick={handleLogout}
                        style={{
                            padding: '12px 24px',
                            background: 'rgba(239,68,68,0.1)',
                            border: `1px solid rgba(239,68,68,0.2)`,
                            borderRadius: '12px',
                            color: '#EF4444',
                            cursor: 'pointer',
                            fontFamily: "'Inter', sans-serif",
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '14px',
                            fontWeight: 600,
                            flex: 1,
                            justifyContent: 'center',
                            transition: 'all 0.3s ease',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(239,68,68,0.2)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(239,68,68,0.1)';
                        }}
                    >
                        <FiLogOut size={18} /> Logout
                    </button>
                    <button
                        style={{
                            padding: '12px 24px',
                            background: 'rgba(239,68,68,0.05)',
                            border: `1px solid ${colors.border}`,
                            borderRadius: '12px',
                            color: colors.textSecondary,
                            cursor: 'pointer',
                            fontFamily: "'Inter', sans-serif",
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '14px',
                            fontWeight: 600,
                            flex: 1,
                            justifyContent: 'center',
                            transition: 'all 0.3s ease',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = '#EF4444';
                            e.currentTarget.style.color = '#EF4444';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = colors.border;
                            e.currentTarget.style.color = colors.textSecondary;
                        }}
                    >
                        <FiTrash2 size={18} /> Delete Account
                    </button>
                </motion.div>

                <style>{`
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                `}</style>

                {/* Version Info */}
                <div style={{
                    marginTop: '24px',
                    textAlign: 'center',
                    fontSize: '12px',
                    color: colors.textMuted,
                }}>
                    <p>ITS v2.0 • Intelligent Tutoring System • © 2026</p>
                </div>

            </div>
        </div>
    );
};

export default Settings;