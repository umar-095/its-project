import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiChevronDown, FiCpu, FiBookOpen,
    FiAlertTriangle, FiZap, FiTarget, FiLoader,
    FiCheck, FiX, FiArrowRight, FiPlay
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const normalizeOptions = (response = {}) => {
    if (Array.isArray(response.options) && response.options.length > 0) return response.options;
    if (Array.isArray(response.choices) && response.choices.length > 0) return response.choices;

    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const opts = letters
        .map((letter) => response[`option${letter}`] || response[letter])
        .filter(Boolean);
    return opts;
};

const parseRelatedPractice = (value) => {
    if (!value) return [];

    if (Array.isArray(value)) {
        return value.flatMap((item) => {
            if (typeof item === 'string') return parseRelatedPractice(item);
            if (item && typeof item === 'object') {
                if (item.question) return [item.question];
                if (item.title) return [item.title];
            }
            return [];
        });
    }

    if (typeof value === 'string') {
        const cleaned = value
            .split(/\n+/)
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => line.replace(/^\d+[.)]\s*/, '').trim())
            .filter(Boolean);

        return cleaned.length > 0 ? cleaned : [value.trim()];
    }

    if (value && typeof value === 'object') {
        if (value.question) return [value.question];
        if (Array.isArray(value.questions)) return value.questions;
    }

    return [];
};

const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

const MCQExplanationPanel = ({ response, index = 0, explanation, onGenerate, isLoading, onTryInSandbox }) => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [expanded, setExpanded] = useState(false);

    const colors = {
        surface: isDark ? '#141E33' : '#FFFFFF',
        surfaceAlt: isDark ? '#0D1525' : '#F8FAFC',
        border: isDark ? '#1E2D45' : '#E2E8F0',
        text: isDark ? '#E8EDF5' : '#1E293B',
        textSecondary: isDark ? '#8B9DC3' : '#64748B',
        textMuted: isDark ? '#5A6E8E' : '#94A3B8',
        teal: '#0D9488',
        blue: '#2563EB',
        gold: '#D97706',
        purple: '#7C3AED',
        rose: '#EC4899',
        emerald: '#059669',
        red: '#DC2626',
    };

    const options = normalizeOptions(response);
    const selected = (response.selectedOption || '').trim();
    const correct = (response.correctAnswer || '').trim();
    const selectedLabel = options.find((opt) => (opt || '').trim() === selected) || selected || 'No answer';
    const correctLabel = options.find((opt) => (opt || '').trim() === correct) || correct || 'Not available';
    const hasWrongSelection = Boolean(selected && correct && selected !== correct);

    const isCorrectOption = (opt) => (opt || '').trim() === correct;
    const isSelected = (opt) => (opt || '').trim() === selected;
    const isWrongSelection = (opt) => isSelected(opt) && !isCorrectOption(opt);

    const renderMarkdownish = (text) => {
        if (!text) return null;
        return text.split('\n').map((line, idx) => {
            const trimmed = line.trim();
            if (!trimmed) return <div key={idx} style={{ height: '6px' }} />;
            const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);

            if (trimmed.startsWith('- ')) {
                return (
                    <div key={idx} style={{ display: 'flex', gap: '8px', marginBottom: '6px', paddingLeft: '4px' }}>
                        <span style={{ color: colors.textMuted, flexShrink: 0 }}>•</span>
                        <span>
                            {parts.map((part, partIdx) => {
                                if (part.startsWith('**') && part.endsWith('**')) {
                                    return <strong key={partIdx} style={{ color: colors.text }}>{part.slice(2, -2)}</strong>;
                                }
                                return <span key={partIdx}>{part}</span>;
                            })}
                        </span>
                    </div>
                );
            }

            return (
                <div key={idx} style={{ marginBottom: '6px', color: colors.textSecondary, lineHeight: 1.6 }}>
                    {parts.map((part, partIdx) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                            return <strong key={partIdx} style={{ color: colors.text }}>{part.slice(2, -2)}</strong>;
                        }
                        return <span key={partIdx}>{part}</span>;
                    })}
                </div>
            );
        });
    };

    const explanationSections = explanation ? [
        { key: 'reasoningChain', title: 'Reasoning Chain', icon: <FiCpu size={14} />, color: colors.blue, items: Array.isArray(explanation.reasoningChain) ? explanation.reasoningChain : [] },
        { key: 'relatedConcepts', title: 'Related Concepts', icon: <FiBookOpen size={14} />, color: colors.purple, items: Array.isArray(explanation.relatedConcepts) ? explanation.relatedConcepts : [] },
        { key: 'commonMistakes', title: 'Common Mistakes', icon: <FiAlertTriangle size={14} />, color: colors.gold, items: Array.isArray(explanation.commonMistakes) ? explanation.commonMistakes : [] },
        { key: 'proTips', title: 'Pro Tips', icon: <FiZap size={14} />, color: colors.emerald, items: Array.isArray(explanation.proTips) ? explanation.proTips : [] },
    ] : [];

    const relatedPracticeItems = parseRelatedPractice(explanation?.relatedPractice || []);

    return (
        <motion.div
            layout
            whileHover={{ y: -2 }}
            style={{
                background: colors.surfaceAlt,
                borderRadius: '16px',
                border: `1px solid ${colors.border}`,
                overflow: 'hidden',
                boxShadow: isDark ? '0 10px 25px rgba(0,0,0,0.15)' : '0 10px 25px rgba(15, 23, 42, 0.06)',
            }}
        >
            <motion.button
                whileTap={{ scale: 0.995 }}
                onClick={() => setExpanded(!expanded)}
                style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '14px',
                    textAlign: 'left',
                    padding: '16px 18px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif",
                }}
            >
                <div style={{ flex: 1, display: 'flex', gap: '12px' }}>
                    <div style={{
                        width: '36px', height: '36px', borderRadius: '10px',
                        background: `linear-gradient(135deg, ${colors.purple}, ${colors.rose})`,
                        color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '13px', fontWeight: 800, flexShrink: 0,
                        boxShadow: '0 4px 12px rgba(124,58,237,0.3)',
                    }}>
                        Q{index + 1}
                    </div>

                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                            <div style={{
                                width: '20px', height: '20px', borderRadius: '50%',
                                background: response?.isCorrect ? `${colors.emerald}20` : `${colors.red}20`,
                                color: response?.isCorrect ? colors.emerald : colors.red,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '11px', fontWeight: 800, flexShrink: 0,
                            }}>
                                {response?.isCorrect ? <FiCheck size={12} /> : <FiX size={12} />}
                            </div>
                            <p style={{ fontSize: '13.5px', fontWeight: 700, color: colors.text, lineHeight: 1.5, margin: 0 }}>
                                {response?.questionText || '(Question text not available)'}
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingLeft: '28px' }}>
                            <span style={{
                                fontSize: '10px', fontWeight: 700, color: colors.textMuted,
                                padding: '3px 9px', borderRadius: '8px',
                                background: colors.surface, border: `1px solid ${colors.border}`,
                            }}>
                                {response?.concept || 'General'}
                            </span>
                            {response?.difficulty && (
                                <span style={{
                                    fontSize: '10px', fontWeight: 700,
                                    color: response?.isCorrect ? colors.emerald : colors.red,
                                    padding: '3px 9px', borderRadius: '8px',
                                    background: response?.isCorrect ? `${colors.emerald}12` : `${colors.red}12`,
                                }}>
                                    {response.isCorrect ? 'Correct' : 'Incorrect'}
                                </span>
                            )}
                        </div>

                        {hasWrongSelection && (
                            <div style={{
                                marginTop: '12px',
                                marginLeft: '28px',
                                padding: '10px 12px',
                                borderRadius: '10px',
                                background: `${colors.emerald}12`,
                                border: `1px solid ${colors.emerald}33`,
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '8px',
                                alignItems: 'center',
                            }}>
                                <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.65px', color: colors.emerald }}>
                                    CORRECT ANSWER
                                </span>
                                <strong style={{ fontSize: '12px', color: colors.text, lineHeight: 1.5 }}>
                                    {correctLabel}
                                </strong>
                            </div>
                        )}
                    </div>
                </div>

                <motion.div
                    animate={{ rotate: expanded ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    style={{ color: colors.textSecondary, flexShrink: 0, marginTop: '8px' }}
                >
                    <FiChevronDown size={18} />
                </motion.div>
            </motion.button>

            <AnimatePresence initial={false}>
                {expanded && (
                    <motion.div
                        key="body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        style={{ overflow: 'hidden' }}
                    >
                        <div style={{ padding: '4px 18px 20px', borderTop: `1px solid ${colors.border}` }}>
                            {options.length > 0 && (
                                <div style={{ marginTop: '16px', marginBottom: '18px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                                        <p style={{
                                            fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.8px',
                                            color: colors.textMuted, margin: 0,
                                        }}>
                                            OPTIONS
                                        </p>
                                        {hasWrongSelection && (
                                            <span style={{
                                                fontSize: '10px', fontWeight: 800, letterSpacing: '0.7px',
                                                color: colors.emerald, background: `${colors.emerald}15`,
                                                padding: '4px 8px', borderRadius: '999px',
                                            }}>
                                                Correct answer visible
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {options.map((opt, i) => {
                                            const correctOpt = isCorrectOption(opt);
                                            const wrongPick = isWrongSelection(opt);
                                            const bg = correctOpt ? `${colors.emerald}15` : wrongPick ? `${colors.red}12` : colors.surface;
                                            const border = correctOpt ? colors.emerald : wrongPick ? colors.red : colors.border;
                                            const badgeBg = correctOpt ? colors.emerald : wrongPick ? colors.red : colors.surfaceAlt;
                                            const badgeColor = correctOpt || wrongPick ? '#FFFFFF' : colors.textSecondary;

                                            return (
                                                <motion.div
                                                    key={i}
                                                    initial={{ opacity: 0, x: -6 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: i * 0.04 }}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px',
                                                        padding: '10px 14px',
                                                        borderRadius: '10px',
                                                        background: bg,
                                                        border: `1.5px solid ${border}`,
                                                    }}
                                                >
                                                    <div style={{
                                                        width: '24px', height: '24px', borderRadius: '6px',
                                                        background: badgeBg,
                                                        color: badgeColor,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '12px', fontWeight: 800, flexShrink: 0,
                                                    }}>
                                                        {letters[i]}
                                                    </div>
                                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                                                        <span style={{ fontSize: '12.5px', color: colors.text, lineHeight: 1.5 }}>{opt}</span>
                                                        {(correctOpt || wrongPick) && (
                                                            <span style={{
                                                                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                                                width: '20px', height: '20px', borderRadius: '50%',
                                                                background: correctOpt ? `${colors.emerald}20` : `${colors.red}20`,
                                                                color: correctOpt ? colors.emerald : colors.red,
                                                            }}>
                                                                {correctOpt ? <FiCheck size={12} /> : <FiX size={12} />}
                                                            </span>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {hasWrongSelection && (
                                <div style={{
                                    marginBottom: '18px',
                                    padding: '12px 14px',
                                    borderRadius: '12px',
                                    border: `1px solid ${colors.emerald}40`,
                                    background: `${colors.emerald}12`,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '8px',
                                    alignItems: 'center',
                                }}>
                                    <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.7px', color: colors.emerald }}>
                                        IMPORTANT
                                    </span>
                                    <span style={{ color: colors.textSecondary, fontSize: '12px' }}>Your answer: {selectedLabel}</span>
                                    <span style={{ color: colors.textMuted, fontSize: '11px' }}>→</span>
                                    <span style={{ fontSize: '12px', fontWeight: 700, color: colors.text }}>Correct answer: {correctLabel}</span>
                                </div>
                            )}

                            {!explanation ? (
                                <div style={{ paddingTop: '8px' }}>
                                    <button
                                        onClick={onGenerate}
                                        disabled={isLoading}
                                        style={{
                                            background: `linear-gradient(135deg, ${colors.purple}, ${colors.rose})`,
                                            border: 'none', color: '#FFFFFF', borderRadius: '10px',
                                            padding: '10px 16px', cursor: isLoading ? 'wait' : 'pointer',
                                            fontSize: '12px', fontWeight: 700, fontFamily: "'Inter', sans-serif",
                                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                                            boxShadow: '0 10px 22px rgba(124, 58, 237, 0.28)',
                                        }}
                                    >
                                        {isLoading ? <FiLoader size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <FiCpu size={12} />}
                                        {isLoading ? 'Generating...' : 'Generate AI explanation'}
                                    </button>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gap: '14px', marginTop: '8px' }}>
                                    {explanationSections.filter((section) => (section.items || []).length > 0).map((section) => (
                                        <div key={section.key} style={{ borderRadius: '12px', background: colors.surface, border: `1px solid ${colors.border}`, padding: '12px 14px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '8px', background: `${section.color}18`, color: section.color }}>
                                                    {section.icon}
                                                </span>
                                                <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 800, color: colors.text }}>
                                                    {section.title}
                                                </h4>
                                            </div>

                                            {section.key === 'reasoningChain' && (
                                                <div style={{ display: 'grid', gap: '8px' }}>
                                                    {(section.items || []).map((item, idx) => (
                                                        <div key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', color: colors.textSecondary }}>
                                                            <span style={{ minWidth: '22px', width: '22px', height: '22px', borderRadius: '50%', background: `${colors.blue}15`, color: colors.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 800 }}>
                                                                {item.step || idx + 1}
                                                            </span>
                                                            <div style={{ flex: 1, fontSize: '12px', lineHeight: 1.6 }}>
                                                                {renderMarkdownish(item.content || item)}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {(section.key === 'relatedConcepts' || section.key === 'commonMistakes' || section.key === 'proTips') && (
                                                <ul style={{ margin: 0, paddingLeft: '18px', display: 'grid', gap: '8px', color: colors.textSecondary, lineHeight: 1.55 }}>
                                                    {(section.items || []).map((item, idx) => {
                                                        const text = typeof item === 'string' ? item : item.explanation || item.concept || item.question || '';
                                                        const label = typeof item === 'string' ? null : item.concept || item.title || null;

                                                        return (
                                                            <li key={idx} style={{ fontSize: '12px' }}>
                                                                {label && <strong style={{ color: colors.text }}>{label}: </strong>}
                                                                {text}
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            )}
                                        </div>
                                    ))}

                                    {relatedPracticeItems.length > 0 && (
                                        <div style={{ borderRadius: '12px', background: colors.surface, border: `1px solid ${colors.border}`, padding: '12px 14px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '8px', background: `${colors.rose}18`, color: colors.rose }}>
                                                    <FiTarget size={14} />
                                                </span>
                                                <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 800, color: colors.text }}>
                                                    Related Practice
                                                </h4>
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                {relatedPracticeItems.map((q, qi) => (
                                                    <motion.button
                                                        key={qi}
                                                        whileHover={{ x: 4, borderColor: colors.rose }}
                                                        onClick={() => onTryInSandbox && onTryInSandbox(q)}
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '10px',
                                                            padding: '11px 14px',
                                                            borderRadius: '10px',
                                                            background: colors.surface,
                                                            border: `1px solid ${colors.border}`,
                                                            cursor: 'pointer',
                                                            textAlign: 'left',
                                                            fontFamily: "'Inter', sans-serif",
                                                            transition: 'all 0.2s ease',
                                                        }}
                                                    >
                                                        <div style={{
                                                            width: '24px', height: '24px', borderRadius: '8px',
                                                            background: `${colors.rose}15`, color: colors.rose,
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            fontSize: '11px', fontWeight: 800, flexShrink: 0,
                                                        }}>
                                                            {qi + 1}
                                                        </div>
                                                        <span style={{ flex: 1, fontSize: '12.5px', color: colors.text, lineHeight: 1.5 }}>
                                                            {q}
                                                        </span>
                                                        <span style={{
                                                            fontSize: '10px', fontWeight: 700,
                                                            color: colors.rose,
                                                            display: 'flex', alignItems: 'center', gap: '4px',
                                                            flexShrink: 0,
                                                            whiteSpace: 'nowrap',
                                                        }}>
                                                            <FiPlay size={10} />
                                                            Try in Sandbox
                                                            <FiArrowRight size={10} />
                                                        </span>
                                                    </motion.button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default MCQExplanationPanel;
