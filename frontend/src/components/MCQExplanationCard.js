import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiBookOpen, FiCheckCircle, FiChevronDown, FiTarget, FiXCircle } from 'react-icons/fi';

const MCQExplanationCard = ({ explanation, cached = false, isDark = false }) => {
    const [openPractice, setOpenPractice] = useState(false);
    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#111827' : '#FFFFFF',
        surfaceAlt: isDark ? '#0B1220' : '#F1F5F9',
        border: isDark ? '#374151' : '#E2E8F0',
        text: isDark ? '#F8FAFC' : '#0F172A',
        textSecondary: isDark ? '#CBD5E1' : '#475569',
        primary: '#2563EB',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
    };

    if (!explanation) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            style={{
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 24,
                overflow: 'hidden',
                boxShadow: '0 18px 50px rgba(15, 23, 42, 0.08)',
            }}
        >
            <div style={{ padding: '22px 24px 16px', borderBottom: `1px solid ${colors.border}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{
                            padding: '6px 10px',
                            borderRadius: 999,
                            background: `${colors.primary}15`,
                            color: colors.primary,
                            fontSize: 12,
                            fontWeight: 800,
                        }}>
                            {explanation.concept || 'General'}
                        </span>
                        <span style={{
                            padding: '6px 10px',
                            borderRadius: 999,
                            background: `${colors.warning}15`,
                            color: colors.warning,
                            fontSize: 12,
                            fontWeight: 800,
                        }}>
                            {explanation.difficulty || 'Intermediate'}
                        </span>
                    </div>

                    {cached && (
                        <span style={{
                            padding: '6px 10px',
                            borderRadius: 999,
                            background: `${colors.success}15`,
                            color: colors.success,
                            fontSize: 12,
                            fontWeight: 800,
                        }}>
                            ⚡ From Cache
                        </span>
                    )}
                </div>

                <h3 style={{ margin: '18px 0 12px', fontSize: '1.15rem', lineHeight: 1.5, color: colors.text }}>
                    {explanation.question || explanation.questionText || 'Question'}
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                    {(explanation.options || []).map((option, optionIndex) => {
                        const isCorrect = String(option).trim() === String(explanation.correctAnswer || '').trim();
                        return (
                            <div
                                key={`${explanation._id || explanation.question || 'option'}-${optionIndex}`}
                                style={{
                                    padding: '12px 14px',
                                    borderRadius: 12,
                                    border: `1px solid ${isCorrect ? colors.success : colors.border}`,
                                    background: isCorrect ? `${colors.success}12` : colors.surfaceAlt,
                                    color: colors.text,
                                    fontWeight: 700,
                                }}
                            >
                                <span style={{ display: 'inline-block', minWidth: 24, color: isCorrect ? colors.success : colors.textSecondary }}>
                                    {String.fromCharCode(65 + optionIndex)}.
                                </span>
                                {' '}{option}
                                {isCorrect && <span style={{ float: 'right', color: colors.success }}>✓</span>}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div style={{ padding: 24, display: 'grid', gap: 22 }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <FiTarget size={18} color={colors.primary} />
                        <h4 style={{ margin: 0, fontSize: '1rem', color: colors.text }}>Reasoning Chain</h4>
                    </div>
                    <div style={{ display: 'grid', gap: 8 }}>
                        {(explanation.reasoningChain || []).map((step) => (
                            <div key={step.step} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: colors.surfaceAlt, borderRadius: 12, padding: '12px 14px', border: `1px solid ${colors.border}` }}>
                                <span style={{ minWidth: 26, height: 26, borderRadius: 8, background: `${colors.primary}18`, color: colors.primary, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                                    {step.step}
                                </span>
                                <span style={{ color: colors.textSecondary, lineHeight: 1.6 }}>{step.content}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <FiBookOpen size={18} color={colors.primary} />
                        <h4 style={{ margin: 0, fontSize: '1rem', color: colors.text }}>Related Concepts</h4>
                    </div>
                    <div style={{ display: 'grid', gap: 10 }}>
                        {(explanation.relatedConcepts || []).map((item) => (
                            <div key={item.concept} style={{ background: colors.surfaceAlt, border: `1px solid ${colors.border}`, borderRadius: 12, padding: '12px 14px' }}>
                                <div style={{ fontWeight: 800, marginBottom: 4, color: colors.text }}>{item.concept}</div>
                                <div style={{ color: colors.textSecondary, lineHeight: 1.55 }}>{item.explanation}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <FiXCircle size={18} color={colors.danger} />
                        <h4 style={{ margin: 0, fontSize: '1rem', color: colors.text }}>Common Mistakes</h4>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8, color: colors.textSecondary, lineHeight: 1.6 }}>
                        {(explanation.commonMistakes || []).map((item, index) => (
                            <li key={`${item}-${index}`}>{item}</li>
                        ))}
                    </ul>
                </div>

                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <FiCheckCircle size={18} color={colors.warning} />
                        <h4 style={{ margin: 0, fontSize: '1rem', color: colors.text }}>Pro Tips</h4>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8, color: colors.textSecondary, lineHeight: 1.6 }}>
                        {(explanation.proTips || []).map((tip, index) => (
                            <li key={`${tip}-${index}`}>{tip}</li>
                        ))}
                    </ul>
                </div>

                <div>
                    <button
                        onClick={() => setOpenPractice(!openPractice)}
                        style={{
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            border: `1px solid ${colors.border}`,
                            background: colors.surfaceAlt,
                            color: colors.text,
                            padding: '12px 14px',
                            borderRadius: 12,
                            cursor: 'pointer',
                            fontWeight: 700,
                        }}
                    >
                        <span>Related Practice</span>
                        <FiChevronDown size={16} style={{ transform: openPractice ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
                    </button>

                    {openPractice && (
                        <div style={{ marginTop: 12, display: 'grid', gap: 12 }}>
                            {(explanation.relatedPractice || []).map((practice, index) => (
                                <div key={`${practice.question}-${index}`} style={{ background: colors.surfaceAlt, borderRadius: 12, border: `1px solid ${colors.border}`, padding: 14 }}>
                                    <div style={{ fontWeight: 800, marginBottom: 8, color: colors.text }}>{practice.question}</div>
                                    <div style={{ display: 'grid', gap: 6 }}>
                                        {(practice.options || []).map((option, optIndex) => (
                                            <div key={`${practice.question}-option-${optIndex}`} style={{ color: colors.textSecondary, fontSize: 14 }}>
                                                {String.fromCharCode(65 + optIndex)}. {option}
                                            </div>
                                        ))}
                                    </div>
                                    <div style={{ marginTop: 10, color: colors.textSecondary, lineHeight: 1.6 }}>
                                        <strong style={{ color: colors.text }}>Answer:</strong> {practice.correctAnswer}
                                    </div>
                                    <div style={{ marginTop: 8, color: colors.textSecondary, lineHeight: 1.6 }}>{practice.explanation}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default MCQExplanationCard;
