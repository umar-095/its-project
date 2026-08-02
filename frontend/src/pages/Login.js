import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLock, FiEye, FiEyeOff, FiArrowRight, FiUser, FiShield } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import MainLogo from '../components/MainLogo';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [activeRole, setActiveRole] = useState('student');

    const { login } = useAuth();
    const { theme } = useTheme();
    const navigate = useNavigate();

    useEffect(() => {
        const handleMouse = (e) => setMousePos({ x: e.clientX, y: e.clientY });
        window.addEventListener('mousemove', handleMouse);
        return () => window.removeEventListener('mousemove', handleMouse);
    }, []);

    const validate = () => {
        const newErrors = {};
        if (!username.trim()) newErrors.username = 'Username is required';
        if (!password) newErrors.password = 'Password is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            const data = await login(username, password);
            
            if (activeRole === 'admin' && data.user.role !== 'admin') {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                toast.error('This account is not an admin. Please use Student login.');
                setLoading(false);
                window.location.href = '/login';
                return;
            }
            
            if (activeRole === 'student' && data.user.role === 'admin') {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                toast.error('Admin accounts must use the Admin login tab.');
                setLoading(false);
                window.location.href = '/login';
                return;
            }
            
            toast.success(`Welcome back, ${data.user.name}! ❄️`);
            
            if (data.user.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/dashboard');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const colors = {
        ice1: '#E0F2FE', ice2: '#BAE6FD', ice3: '#7DD3FC', ice4: '#38BDF8', ice5: '#0EA5E9', ice6: '#0284C7',
        frost: 'rgba(255, 255, 255, 0.7)', frostBorder: 'rgba(255, 255, 255, 0.3)',
        cardBg: 'rgba(255, 255, 255, 0.25)', cardBorder: 'rgba(255, 255, 255, 0.4)',
        text: '#0F172A', textSecondary: '#334155',
        inputBg: 'rgba(255, 255, 255, 0.5)', inputBorder: 'rgba(255, 255, 255, 0.6)',
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 25%, #7DD3FC 50%, #38BDF8 75%, #E0F2FE 100%)',
            backgroundSize: '400% 400%', animation: 'gradientShift 10s ease infinite',
            position: 'relative', overflow: 'hidden', padding: '20px',
        }}>
            <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle 400px at ${mousePos.x}px ${mousePos.y}px, rgba(255,255,255,0.5), transparent)`, pointerEvents: 'none', zIndex: 0 }} />

            {[{ top: '8%', left: '10%', size: 60, delay: 0, rotate: 0 }, { top: '15%', right: '12%', size: 45, delay: 1.5, rotate: 45 }, { bottom: '20%', left: '8%', size: 50, delay: 3, rotate: 30 }, { bottom: '12%', right: '15%', size: 55, delay: 4.5, rotate: -20 }, { top: '45%', left: '5%', size: 35, delay: 2, rotate: 15 }, { top: '35%', right: '8%', size: 40, delay: 5, rotate: -10 }].map((ice, i) => (
                <motion.div key={i} style={{ position: 'absolute', top: ice.top || 'auto', bottom: ice.bottom || 'auto', left: ice.left || 'auto', right: ice.right || 'auto', width: ice.size, height: ice.size, borderRadius: '20%', background: 'rgba(255,255,255,0.3)', border: '2px solid rgba(255,255,255,0.5)', transform: `rotate(${ice.rotate}deg)`, pointerEvents: 'none', zIndex: 0, boxShadow: '0 8px 32px rgba(255,255,255,0.2), inset 0 0 20px rgba(255,255,255,0.3)' }}
                    animate={{ y: [0, -20, 0], rotate: [ice.rotate, ice.rotate + 10, ice.rotate], scale: [1, 1.05, 1], opacity: [0.6, 0.9, 0.6] }}
                    transition={{ duration: 6, repeat: Infinity, delay: ice.delay, ease: 'easeInOut' }} />
            ))}

            <motion.div style={{ position: 'absolute', top: '50%', left: '50%', width: '600px', height: '600px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.2)', transform: 'translate(-50%, -50%)', pointerEvents: 'none', zIndex: 0 }}
                animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }} />
            <motion.div style={{ position: 'absolute', top: '50%', left: '50%', width: '450px', height: '450px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.15)', transform: 'translate(-50%, -50%)', pointerEvents: 'none', zIndex: 0 }}
                animate={{ rotate: -360 }} transition={{ duration: 25, repeat: Infinity, ease: 'linear' }} />

            <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, type: 'spring' }} style={{ marginBottom: '32px', zIndex: 1 }}>
                <MainLogo width={240} height={65} />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 40, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, delay: 0.2, type: 'spring' }}
                style={{ background: 'rgba(255, 255, 255, 0.3)', backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)', borderRadius: '28px', padding: '38px 36px', width: '100%', maxWidth: '450px', border: '1px solid rgba(255, 255, 255, 0.5)', boxShadow: '0 20px 60px rgba(14, 165, 233, 0.2), 0 0 0 1px rgba(255, 255, 255, 0.3), inset 0 0 30px rgba(255, 255, 255, 0.2)', zIndex: 1 }}>
                
                <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 0.5, delay: 0.4, type: 'spring' }}
                    style={{ width: '64px', height: '64px', borderRadius: '20px', background: 'linear-gradient(135deg, rgba(255,255,255,0.6), rgba(186,230,253,0.8))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', border: '2px solid rgba(255,255,255,0.8)', boxShadow: '0 8px 25px rgba(14, 165, 233, 0.25)' }}>
                    <span style={{ fontSize: '30px' }}>❄️</span>
                </motion.div>

                <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#0F172A', textAlign: 'center', marginBottom: '4px' }}>Welcome Back</h2>
                <p style={{ fontSize: '14px', color: '#334155', textAlign: 'center', marginBottom: '24px' }}>Sign in to your AI-powered learning platform</p>

                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.5)', borderRadius: '14px', padding: '4px', marginBottom: '24px', border: '1px solid rgba(255,255,255,0.6)' }}>
                    <button onClick={() => setActiveRole('student')} style={{ flex: 1, padding: '10px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '13px', fontWeight: 600, background: activeRole === 'student' ? '#FFFFFF' : 'transparent', color: activeRole === 'student' ? '#0EA5E9' : '#64748B', boxShadow: activeRole === 'student' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none', transition: 'all 0.3s ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><FiUser size={16} /> Student</button>
                    <button onClick={() => setActiveRole('admin')} style={{ flex: 1, padding: '10px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '13px', fontWeight: 600, background: activeRole === 'admin' ? '#FFFFFF' : 'transparent', color: activeRole === 'admin' ? '#7C3AED' : '#64748B', boxShadow: activeRole === 'admin' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none', transition: 'all 0.3s ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><FiShield size={16} /> Admin</button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
                        <div style={{ position: 'relative' }}>
                            <FiUser style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#0EA5E9', fontSize: '18px', zIndex: 1 }} />
                            <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)}
                                style={{ width: '100%', padding: '14px 16px 14px 48px', background: 'rgba(255,255,255,0.6)', border: `2px solid ${errors.username ? '#EF4444' : 'rgba(255,255,255,0.8)'}`, borderRadius: '14px', fontSize: '15px', fontFamily: "'Inter', sans-serif", color: '#0F172A', outline: 'none', transition: 'all 0.2s ease' }} />
                        </div>
                        {errors.username && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px', marginLeft: '4px' }}>{errors.username}</p>}
                    </motion.div>

                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
                        <div style={{ position: 'relative' }}>
                            <FiLock style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#0EA5E9', fontSize: '18px', zIndex: 1 }} />
                            <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}
                                style={{ width: '100%', padding: '14px 48px 14px 48px', background: 'rgba(255,255,255,0.6)', border: `2px solid ${errors.password ? '#EF4444' : 'rgba(255,255,255,0.8)'}`, borderRadius: '14px', fontSize: '15px', fontFamily: "'Inter', sans-serif", color: '#0F172A', outline: 'none' }} />
                            <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#0EA5E9', fontSize: '18px', zIndex: 1 }}>{showPassword ? <FiEyeOff /> : <FiEye />}</span>
                        </div>
                        {errors.password && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px', marginLeft: '4px' }}>{errors.password}</p>}
                        
                        {/* Forgot Password Link */}
                        <div style={{ textAlign: 'right', marginTop: '6px' }}>
                            <Link to="/forgot-password" style={{ color: '#0EA5E9', fontSize: '12px', fontWeight: 500, textDecoration: 'none' }}>
                                Forgot password?
                            </Link>
                        </div>
                    </motion.div>

                    <motion.button type="submit" disabled={loading} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        style={{ width: '100%', padding: '15px', background: activeRole === 'admin' ? 'linear-gradient(135deg, #7C3AED, #EC4899)' : 'linear-gradient(135deg, #0EA5E9, #0284C7)', color: '#FFFFFF', border: 'none', borderRadius: '14px', fontSize: '16px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif", marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', boxShadow: activeRole === 'admin' ? '0 8px 25px rgba(124,58,237,0.4)' : '0 8px 25px rgba(14, 165, 233, 0.4)' }}>
                        {loading ? (<div style={{ width: '22px', height: '22px', border: '3px solid rgba(255,255,255,0.3)', borderTop: '3px solid #fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />) : (<>Sign In as {activeRole === 'admin' ? 'Admin' : 'Student'} <FiArrowRight size={18} /></>)}
                    </motion.button>
                </form>

                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} style={{ textAlign: 'center', marginTop: '22px', fontSize: '14px', color: '#334155' }}>
                    Don't have an account?{' '}<Link to="/register" style={{ color: '#0284C7', fontWeight: 600, textDecoration: 'none' }}>Create one</Link>
                </motion.p>
            </motion.div>
        </div>
    );
};

export default Login;