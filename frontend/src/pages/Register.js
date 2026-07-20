import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiUserPlus, FiArrowRight, FiCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import MainLogo from '../components/MainLogo';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    const { register } = useAuth();
    const { theme } = useTheme();
    const navigate = useNavigate();

    useEffect(() => {
        const handleMouse = (e) => setMousePos({ x: e.clientX, y: e.clientY });
        window.addEventListener('mousemove', handleMouse);
        return () => window.removeEventListener('mousemove', handleMouse);
    }, []);

    const getStrength = (pass) => {
        let s = 0;
        if (pass.length >= 6) s++;
        if (pass.length >= 8) s++;
        if (/[A-Z]/.test(pass)) s++;
        if (/[0-9]/.test(pass)) s++;
        if (/[^A-Za-z0-9]/.test(pass)) s++;
        return s;
    };
    const strength = getStrength(password);
    const strengthLabels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const strengthColors = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#10B981'];

    const validate = () => {
        const newErrors = {};
        if (!name.trim()) newErrors.name = 'Name is required';
        if (!email.trim()) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email';
        if (!password) newErrors.password = 'Password is required';
        else if (password.length < 6) newErrors.password = 'At least 6 characters';
        if (!confirmPassword) newErrors.confirmPassword = 'Please confirm password';
        else if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            await register(name, email, password);
            toast.success('Account created successfully! ❄️');
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 25%, #7DD3FC 50%, #38BDF8 75%, #E0F2FE 100%)',
            backgroundSize: '400% 400%',
            animation: 'gradientShift 10s ease infinite',
            position: 'relative', overflow: 'hidden', padding: '20px',
        }}>
            {/* Mouse-follow glow */}
            <div style={{
                position: 'absolute', inset: 0,
                background: `radial-gradient(circle 400px at ${mousePos.x}px ${mousePos.y}px, rgba(255,255,255,0.5), transparent)`,
                pointerEvents: 'none', zIndex: 0,
            }} />

            {/* Floating ice crystals */}
            {[
                { top: '10%', right: '10%', size: 50, delay: 0, rotate: 30 },
                { bottom: '15%', left: '12%', size: 55, delay: 2, rotate: -15 },
                { top: '40%', left: '8%', size: 40, delay: 3.5, rotate: 20 },
                { bottom: '25%', right: '10%', size: 45, delay: 1, rotate: -25 },
            ].map((ice, i) => (
                <motion.div key={i}
                    style={{
                        position: 'absolute', top: ice.top || 'auto', bottom: ice.bottom || 'auto',
                        left: ice.left || 'auto', right: ice.right || 'auto',
                        width: ice.size, height: ice.size, borderRadius: '20%',
                        background: 'rgba(255,255,255,0.3)',
                        border: '2px solid rgba(255,255,255,0.5)',
                        transform: `rotate(${ice.rotate}deg)`,
                        pointerEvents: 'none', zIndex: 0,
                        boxShadow: '0 8px 32px rgba(255,255,255,0.2), inset 0 0 20px rgba(255,255,255,0.3)',
                    }}
                    animate={{ y: [0, -20, 0], rotate: [ice.rotate, ice.rotate + 10, ice.rotate], scale: [1, 1.05, 1], opacity: [0.6, 0.9, 0.6] }}
                    transition={{ duration: 6, repeat: Infinity, delay: ice.delay, ease: 'easeInOut' }}
                />
            ))}

            {/* Rotating frost rings */}
            <motion.div style={{ position: 'absolute', top: '50%', left: '50%', width: '550px', height: '550px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.2)', transform: 'translate(-50%, -50%)', pointerEvents: 'none', zIndex: 0 }}
                animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }} />
            <motion.div style={{ position: 'absolute', top: '50%', left: '50%', width: '420px', height: '420px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.15)', transform: 'translate(-50%, -50%)', pointerEvents: 'none', zIndex: 0 }}
                animate={{ rotate: -360 }} transition={{ duration: 25, repeat: Infinity, ease: 'linear' }} />

            {/* Logo */}
            <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, type: 'spring' }}
                style={{ marginBottom: '28px', zIndex: 1 }}>
                <MainLogo width={240} height={65} />
            </motion.div>

            {/* Frosted Glass Card */}
            <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2, type: 'spring' }}
                style={{
                    background: 'rgba(255, 255, 255, 0.3)', backdropFilter: 'blur(30px)',
                    WebkitBackdropFilter: 'blur(30px)', borderRadius: '28px',
                    padding: '38px 34px', width: '100%', maxWidth: '460px',
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                    boxShadow: '0 20px 60px rgba(14, 165, 233, 0.2), 0 0 0 1px rgba(255, 255, 255, 0.3), inset 0 0 30px rgba(255, 255, 255, 0.2)',
                    zIndex: 1,
                }}>
                {/* Icon */}
                <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 0.5, delay: 0.4, type: 'spring' }}
                    style={{ width: '64px', height: '64px', borderRadius: '20px', background: 'linear-gradient(135deg, rgba(255,255,255,0.6), rgba(186,230,253,0.8))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 22px', border: '2px solid rgba(255,255,255,0.8)', boxShadow: '0 8px 25px rgba(14, 165, 233, 0.25)' }}>
                    <span style={{ fontSize: '30px' }}>❄️</span>
                </motion.div>

                <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#0F172A', textAlign: 'center', marginBottom: '4px' }}>Create Account</h2>
                <p style={{ fontSize: '14px', color: '#334155', textAlign: 'center', marginBottom: '24px' }}>Start your AI-powered learning journey</p>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {/* Name */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
                        <div style={{ position: 'relative' }}>
                            <FiUser style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#0EA5E9', fontSize: '18px', zIndex: 1 }} />
                            <input type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)}
                                style={{ width: '100%', padding: '13px 16px 13px 48px', background: 'rgba(255,255,255,0.6)', border: `2px solid ${errors.name ? '#EF4444' : 'rgba(255,255,255,0.8)'}`, borderRadius: '14px', fontSize: '14px', fontFamily: "'Inter', sans-serif", color: '#0F172A', outline: 'none' }} />
                        </div>
                        {errors.name && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px', marginLeft: '4px' }}>{errors.name}</p>}
                    </motion.div>

                    {/* Email */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.55 }}>
                        <div style={{ position: 'relative' }}>
                            <FiMail style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#0EA5E9', fontSize: '18px', zIndex: 1 }} />
                            <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)}
                                style={{ width: '100%', padding: '13px 16px 13px 48px', background: 'rgba(255,255,255,0.6)', border: `2px solid ${errors.email ? '#EF4444' : 'rgba(255,255,255,0.8)'}`, borderRadius: '14px', fontSize: '14px', fontFamily: "'Inter', sans-serif", color: '#0F172A', outline: 'none' }} />
                        </div>
                        {errors.email && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px', marginLeft: '4px' }}>{errors.email}</p>}
                    </motion.div>

                    {/* Password */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
                        <div style={{ position: 'relative' }}>
                            <FiLock style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#0EA5E9', fontSize: '18px', zIndex: 1 }} />
                            <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}
                                style={{ width: '100%', padding: '13px 48px 13px 48px', background: 'rgba(255,255,255,0.6)', border: `2px solid ${errors.password ? '#EF4444' : 'rgba(255,255,255,0.8)'}`, borderRadius: '14px', fontSize: '14px', fontFamily: "'Inter', sans-serif", color: '#0F172A', outline: 'none' }} />
                            <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#0EA5E9', fontSize: '18px', zIndex: 1 }}>
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </span>
                        </div>
                        {errors.password && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px', marginLeft: '4px' }}>{errors.password}</p>}
                        {password.length > 0 && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginTop: '8px' }}>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    {[1, 2, 3, 4, 5].map((lvl) => (
                                        <div key={lvl} style={{ flex: 1, height: '5px', borderRadius: '3px', background: lvl <= strength ? strengthColors[strength - 1] : '#E2E8F0', transition: 'background 0.3s ease' }} />
                                    ))}
                                </div>
                                <p style={{ fontSize: '11px', color: strength > 0 ? strengthColors[strength - 1] : '#94A3B8', textAlign: 'right', marginTop: '3px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                                    {strength > 0 ? strengthLabels[strength - 1] : 'Enter password'}{strength >= 4 && <FiCheck size={12} />}
                                </p>
                            </motion.div>
                        )}
                    </motion.div>

                    {/* Confirm Password */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.65 }}>
                        <div style={{ position: 'relative' }}>
                            <FiLock style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#0EA5E9', fontSize: '18px', zIndex: 1 }} />
                            <input type={showPassword ? 'text' : 'password'} placeholder="Confirm password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                                style={{ width: '100%', padding: '13px 16px 13px 48px', background: 'rgba(255,255,255,0.6)', border: `2px solid ${errors.confirmPassword ? '#EF4444' : 'rgba(255,255,255,0.8)'}`, borderRadius: '14px', fontSize: '14px', fontFamily: "'Inter', sans-serif", color: '#0F172A', outline: 'none' }} />
                        </div>
                        {errors.confirmPassword && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px', marginLeft: '4px' }}>{errors.confirmPassword}</p>}
                    </motion.div>

                    {/* Submit */}
                    <motion.button type="submit" disabled={loading}
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        style={{ width: '100%', padding: '15px', background: 'linear-gradient(135deg, #0EA5E9, #0284C7)', color: '#FFFFFF', border: 'none', borderRadius: '14px', fontSize: '16px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif", marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', boxShadow: '0 8px 25px rgba(14, 165, 233, 0.4)' }}>
                        {loading ? (
                            <div style={{ width: '22px', height: '22px', border: '3px solid rgba(255,255,255,0.3)', borderTop: '3px solid #fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                        ) : (
                            <>Create Account <FiArrowRight size={18} /></>
                        )}
                    </motion.button>
                </form>

                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
                    style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#334155' }}>
                    Already have an account?{' '}
                    <Link to="/login" style={{ color: '#0284C7', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
                </motion.p>
            </motion.div>
        </div>
    );
};

export default Register;