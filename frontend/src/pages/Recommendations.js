import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiBookOpen, FiVideo, FiFileText, FiExternalLink,
    FiRefreshCw, FiCpu, FiTarget, FiStar, FiZap,
    FiArrowLeft, FiLoader, FiAlertCircle, FiCheckCircle
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { recommendationAPI } from '../services/api';
import { toast } from 'react-toastify';

const Recommendations = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const isDark = theme === 'dark';

    const [recommendations, setRecommendations] = useState(null);
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
        primary: '#2563EB',
        teal: '#0D9488',
        gold: '#D97706',
        purple: '#7C3AED',
        emerald: '#059669',
        rose: '#EC4899',
    };

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const fetchRecommendations = async () => {
        setLoading(true);
        try {
            const response = await recommendationAPI.getRecommendations();
            if (response.data.success) {
                setRecommendations(response.data.data);
            }
        } catch (error) {
            console.log('Loading recommendations...');
        } finally {
            setLoading(false);
        }
    };

    const generateRecommendations = async () => {
        setGenerating(true);
        try {
            const response = await recommendationAPI.generate();
            if (response.data.success) {
                toast.success('Recommendations generated! 🎉');
                setRecommendations(response.data.data);
            }
        } catch (error) {
            toast.error('Failed to generate recommendations');
        } finally {
            setGenerating(false);
        }
    };

    const getIcon = (type) => {
        if (type === 'video') return <FiVideo size={20} />;
        if (type === 'book') return <FiBookOpen size={20} />;
        return <FiFileText size={20} />;
    };

    const getTypeColor = (type) => {
        if (type === 'video') return '#EF4444';
        if (type === 'book') return '#2563EB';
        return '#0D9488';
    };

    const getTypeLabel = (type) => {
        if (type === 'video') return 'Video';
        if (type === 'book') return 'Book';
        return 'Article';
    };

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <Navbar />
            
            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px 48px' }}>
                
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{ marginBottom: '32px' }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <button
                            onClick={() => navigate('/dashboard')}
                            style={{
                                background: colors.surface,
                                border: `1px solid ${colors.border}`,
                                borderRadius: '10px',
                                padding: '8px 12px',
                                cursor: 'pointer',
                                color: colors.textSecondary,
                                display: 'flex',
                                alignItems: 'center',
                            }}
                        >
                            <FiArrowLeft size={18} />
                        </button>
                        <div style={{
                            width: '44px', height: '44px', borderRadius: '14px',
                            background: 'linear-gradient(135deg, #D97706, #F59E0B)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 8px 20px rgba(217,119,6,0.3)',
                        }}>
                            <FiStar size={22} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '26px', fontWeight: 800, color: colors.text }}>
                                Personalized Recommendations
                            </h1>
                            <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                                AI-curated resources based on your quiz performance
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Generate Button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        background: `linear-gradient(135deg, ${colors.gold}15, ${colors.primary}10)`,
                        borderRadius: '20px',
                        padding: '28px',
                        border: `1px solid ${colors.border}`,
                        marginBottom: '28px',
                        textAlign: 'center',
                    }}
                >
                    <FiCpu size={36} color={colors.gold} style={{ marginBottom: '12px' }} />
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.text, marginBottom: '6px' }}>
                        Analyze Your Weak Areas
                    </h3>
                    <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '20px', maxWidth: '500px', margin: '0 auto 20px' }}>
                        Our AI analyzes your quiz results to identify concepts you need to improve and recommends the best learning resources for you.
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={generateRecommendations}
                        disabled={generating}
                        style={{
                            padding: '14px 32px',
                            background: `linear-gradient(135deg, ${colors.gold}, ${colors.primary})`,
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '14px',
                            fontSize: '15px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontFamily: "'Inter', sans-serif",
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '10px',
                            boxShadow: '0 8px 25px rgba(217,119,6,0.3)',
                        }}
                    >
                        {generating ? (
                            <>
                                <div style={{
                                    width: '20px', height: '20px',
                                    border: '2.5px solid rgba(255,255,255,0.3)',
                                    borderTop: '2.5px solid #fff',
                                    borderRadius: '50%',
                                    animation: 'spin 0.8s linear infinite',
                                }} />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <FiRefreshCw size={18} /> Generate Recommendations
                            </>
                        )}
                    </motion.button>
                </motion.div>

                {/* Loading State */}
                {loading && (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <div style={{
                            width: '44px', height: '44px',
                            border: '4px solid #E2E8F0',
                            borderTop: '4px solid #2563EB',
                            borderRadius: '50%',
                            animation: 'spin 0.8s linear infinite',
                            margin: '0 auto 16px',
                        }} />
                        <p style={{ color: colors.textSecondary }}>Loading recommendations...</p>
                    </div>
                )}

                {/* Weak Concepts */}
                {recommendations?.weakConcepts && recommendations.weakConcepts.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        style={{ marginBottom: '28px' }}
                    >
                        <h3 style={{
                            fontSize: '17px', fontWeight: 700, color: colors.text,
                            marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px',
                        }}>
                            <FiTarget size={18} color={colors.rose} /> Concepts to Improve
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {recommendations.weakConcepts.map((concept, i) => (
                                <span key={i} style={{
                                    padding: '8px 16px',
                                    borderRadius: '12px',
                                    background: `${colors.rose}12`,
                                    border: `1px solid ${colors.rose}30`,
                                    color: colors.rose,
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    textTransform: 'capitalize',
                                }}>
                                    {concept}
                                </span>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* Resources Grid */}
                {recommendations?.resources && recommendations.resources.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <h3 style={{
                            fontSize: '17px', fontWeight: 700, color: colors.text,
                            marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px',
                        }}>
                            <FiBookOpen size={18} color={colors.primary} /> Recommended Resources
                        </h3>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                            gap: '16px',
                        }}>
                            {recommendations.resources.map((resource, i) => (
                                <motion.a
                                    key={i}
                                    href={resource.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4 + i * 0.05 }}
                                    whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(0,0,0,0.08)' }}
                                    style={{
                                        background: colors.surface,
                                        borderRadius: '18px',
                                        padding: '22px',
                                        border: `1px solid ${colors.border}`,
                                        textDecoration: 'none',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '16px',
                                        transition: 'all 0.3s ease',
                                        cursor: 'pointer',
                                    }}
                                >
                                    {/* Type Icon */}
                                    <div style={{
                                        width: '44px', height: '44px', borderRadius: '12px',
                                        background: `${getTypeColor(resource.type)}12`,
                                        color: getTypeColor(resource.type),
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        flexShrink: 0,
                                    }}>
                                        {getIcon(resource.type)}
                                    </div>

                                    {/* Content */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <span style={{
                                                padding: '3px 10px', borderRadius: '8px',
                                                fontSize: '10px', fontWeight: 600,
                                                background: `${getTypeColor(resource.type)}12`,
                                                color: getTypeColor(resource.type),
                                            }}>
                                                {getTypeLabel(resource.type)}
                                            </span>
                                            {resource.relevanceScore && (
                                                <span style={{
                                                    fontSize: '11px', color: colors.textMuted,
                                                    display: 'flex', alignItems: 'center', gap: '4px',
                                                }}>
                                                    <FiStar size={12} color={colors.gold} />
                                                    {Math.round(resource.relevanceScore * 100)}% match
                                                </span>
                                            )}
                                        </div>
                                        <h4 style={{
                                            fontSize: '15px', fontWeight: 700, color: colors.text,
                                            marginBottom: '4px', lineHeight: 1.3,
                                        }}>
                                            {resource.title}
                                        </h4>
                                        {resource.description && (
                                            <p style={{
                                                fontSize: '12px', color: colors.textSecondary,
                                                lineHeight: 1.4, marginBottom: '8px',
                                            }}>
                                                {resource.description}
                                            </p>
                                        )}
                                        <div style={{
                                            display: 'flex', alignItems: 'center', gap: '6px',
                                            color: colors.primary, fontSize: '12px', fontWeight: 600,
                                        }}>
                                            <FiExternalLink size={14} />
                                            Open Resource
                                        </div>
                                    </div>
                                </motion.a>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* Empty State */}
                {!loading && (!recommendations?.resources || recommendations.resources.length === 0) && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                            textAlign: 'center',
                            padding: '60px 20px',
                            background: colors.surface,
                            borderRadius: '20px',
                            border: `1px solid ${colors.border}`,
                        }}
                    >
                        <div style={{
                            width: '70px', height: '70px', borderRadius: '20px',
                            background: `${colors.gold}12`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 16px',
                        }}>
                            <FiStar size={32} color={colors.gold} />
                        </div>
                        <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.text, marginBottom: '6px' }}>
                            No Recommendations Yet
                        </h3>
                        <p style={{ fontSize: '14px', color: colors.textSecondary, maxWidth: '400px', margin: '0 auto' }}>
                            Complete some quizzes and click "Generate Recommendations" to get personalized learning resources based on your performance.
                        </p>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Recommendations;