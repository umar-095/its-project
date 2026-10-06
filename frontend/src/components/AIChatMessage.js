import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, prism } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { motion } from 'framer-motion';
import {
    FiCopy, FiCheck, FiRefreshCw, FiThumbsUp,
    FiUser, FiCpu, FiBookmark
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';

const AIChatMessage = ({ message, onRegenerate, isLast }) => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [copied, setCopied] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const isUser = message.role === 'user';

    const colors = {
        userBg: isDark ? '#1E293B' : '#F1F5F9',
        assistantBg: isDark ? '#0F172A' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        primary: '#2563EB',
        teal: '#0D9488',
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(message.content);
            setCopied(true);
            toast.success('Copied to clipboard!');
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            toast.error('Failed to copy');
        }
    };

    const handleFeedback = (type) => {
        setFeedback(type);
        toast.success(type === 'up' ? 'Thanks for the feedback!' : 'We will improve!');
    };

    // Format time
    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{
                display: 'flex',
                gap: '12px',
                padding: '16px 0',
                flexDirection: isUser ? 'row-reverse' : 'row',
            }}
        >
            {/* Avatar */}
            <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: isUser
                    ? 'linear-gradient(135deg, #2563EB, #1D4ED8)'
                    : 'linear-gradient(135deg, #0D9488, #059669)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: isUser
                    ? '0 4px 12px rgba(37,99,235,0.25)'
                    : '0 4px 12px rgba(13,148,136,0.25)',
            }}>
                {isUser ? <FiUser size={18} color="#fff" /> : <FiCpu size={18} color="#fff" />}
            </div>

            {/* Message content */}
            <div style={{
                flex: 1,
                maxWidth: '85%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: isUser ? 'flex-end' : 'flex-start',
            }}>
                {/* Header (name + time) */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '6px',
                    flexDirection: isUser ? 'row-reverse' : 'row',
                }}>
                    <span style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: colors.text,
                    }}>
                        {isUser ? 'You' : 'Synthesis Clone™'}
                    </span>
                    <span style={{
                        fontSize: '11px',
                        color: colors.textSecondary,
                    }}>
                        {formatTime(message.timestamp)}
                    </span>
                </div>

                {/* Bubble */}
                <div style={{
                    background: isUser ? colors.userBg : colors.assistantBg,
                    border: `1px solid ${colors.border}`,
                    borderRadius: isUser ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                    padding: '12px 16px',
                    color: colors.text,
                    fontSize: '14px',
                    lineHeight: 1.7,
                    width: '100%',
                    wordBreak: 'break-word',
                    position: 'relative',
                }}>
                    {isUser ? (
                        <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{message.content}</p>
                    ) : (
                        <div className="ai-markdown-content">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                    code({ inline, className, children, ...props }) {
                                        const match = /language-(\w+)/.exec(className || '');
                                        const language = match ? match[1] : '';
                                        const codeString = String(children).replace(/\n$/, '');

                                        if (!inline && match) {
                                            return (
                                                <div style={{ position: 'relative', margin: '12px 0' }}>
                                                    <div style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                        background: isDark ? '#0F172A' : '#F1F5F9',
                                                        padding: '6px 12px',
                                                        borderRadius: '8px 8px 0 0',
                                                        borderBottom: `1px solid ${colors.border}`,
                                                    }}>
                                                        <span style={{
                                                            fontSize: '11px',
                                                            fontWeight: 600,
                                                            color: colors.textSecondary,
                                                            textTransform: 'uppercase',
                                                        }}>
                                                            {language}
                                                        </span>
                                                        <button
                                                            onClick={() => {
                                                                navigator.clipboard.writeText(codeString);
                                                                toast.success('Code copied!');
                                                            }}
                                                            style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '4px',
                                                                background: 'none',
                                                                border: 'none',
                                                                color: colors.textSecondary,
                                                                fontSize: '11px',
                                                                cursor: 'pointer',
                                                                fontFamily: "'Inter', sans-serif",
                                                            }}
                                                        >
                                                            <FiCopy size={11} /> Copy
                                                        </button>
                                                    </div>
                                                    <SyntaxHighlighter
                                                        language={language || 'text'}
                                                        style={isDark ? vscDarkPlus : prism}
                                                        customStyle={{
                                                            margin: 0,
                                                            borderRadius: '0 0 8px 8px',
                                                            fontSize: '13px',
                                                            padding: '14px 16px',
                                                            background: isDark ? '#0A0F1E' : '#F8FAFC',
                                                        }}
                                                        codeTagProps={{
                                                            style: {
                                                                fontFamily: "'Fira Code', 'Monaco', 'Courier New', monospace",
                                                            },
                                                        }}
                                                    >
                                                        {codeString}
                                                    </SyntaxHighlighter>
                                                </div>
                                            );
                                        }

                                        return (
                                            <code
                                                className={className}
                                                style={{
                                                    background: isDark ? '#1E293B' : '#F1F5F9',
                                                    padding: '2px 6px',
                                                    borderRadius: '4px',
                                                    fontSize: '13px',
                                                    fontFamily: "'Fira Code', 'Monaco', monospace",
                                                    color: '#EC4899',
                                                }}
                                                {...props}
                                            >
                                                {children}
                                            </code>
                                        );
                                    },
                                    p: ({ children }) => (
                                        <p style={{ margin: '8px 0', lineHeight: 1.7 }}>{children}</p>
                                    ),
                                    ul: ({ children }) => (
                                        <ul style={{ paddingLeft: '20px', margin: '8px 0' }}>{children}</ul>
                                    ),
                                    ol: ({ children }) => (
                                        <ol style={{ paddingLeft: '20px', margin: '8px 0' }}>{children}</ol>
                                    ),
                                    li: ({ children }) => (
                                        <li style={{ margin: '4px 0' }}>{children}</li>
                                    ),
                                    h1: ({ children }) => (
                                        <h1 style={{ fontSize: '20px', fontWeight: 700, margin: '16px 0 8px', color: colors.text }}>{children}</h1>
                                    ),
                                    h2: ({ children }) => (
                                        <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '14px 0 6px', color: colors.text }}>{children}</h2>
                                    ),
                                    h3: ({ children }) => (
                                        <h3 style={{ fontSize: '16px', fontWeight: 600, margin: '12px 0 6px', color: colors.text }}>{children}</h3>
                                    ),
                                    blockquote: ({ children }) => (
                                        <blockquote style={{
                                            borderLeft: `3px solid ${colors.primary}`,
                                            paddingLeft: '12px',
                                            margin: '10px 0',
                                            color: colors.textSecondary,
                                            fontStyle: 'italic',
                                        }}>
                                            {children}
                                        </blockquote>
                                    ),
                                    table: ({ children }) => (
                                        <div style={{ overflowX: 'auto', margin: '12px 0' }}>
                                            <table style={{
                                                borderCollapse: 'collapse',
                                                width: '100%',
                                                fontSize: '13px',
                                            }}>
                                                {children}
                                            </table>
                                        </div>
                                    ),
                                    th: ({ children }) => (
                                        <th style={{
                                            border: `1px solid ${colors.border}`,
                                            padding: '8px 12px',
                                            background: isDark ? '#1E293B' : '#F1F5F9',
                                            fontWeight: 600,
                                            textAlign: 'left',
                                        }}>{children}</th>
                                    ),
                                    td: ({ children }) => (
                                        <td style={{
                                            border: `1px solid ${colors.border}`,
                                            padding: '8px 12px',
                                        }}>{children}</td>
                                    ),
                                    a: ({ children, href }) => (
                                        <a
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{ color: colors.primary, textDecoration: 'underline' }}
                                        >
                                            {children}
                                        </a>
                                    ),
                                }}
                            >
                                {message.content}
                            </ReactMarkdown>
                        </div>
                    )}
                </div>

                {/* Action buttons (only for assistant) */}
                {!isUser && (
                    <div style={{
                        display: 'flex',
                        gap: '6px',
                        marginTop: '8px',
                        flexWrap: 'wrap',
                    }}>
                        <ActionButton
                            icon={copied ? <FiCheck size={13} /> : <FiCopy size={13} />}
                            label={copied ? 'Copied' : 'Copy'}
                            onClick={handleCopy}
                            colors={colors}
                            isDark={isDark}
                            active={copied}
                        />
                        {isLast && onRegenerate && (
                            <ActionButton
                                icon={<FiRefreshCw size={13} />}
                                label="Regenerate"
                                onClick={onRegenerate}
                                colors={colors}
                                isDark={isDark}
                            />
                        )}
                        <ActionButton
                            icon={<FiThumbsUp size={13} />}
                            label={feedback === 'up' ? 'Liked' : 'Helpful'}
                            onClick={() => handleFeedback('up')}
                            colors={colors}
                            isDark={isDark}
                            active={feedback === 'up'}
                        />
                        <ActionButton
                            icon={<FiBookmark size={13} />}
                            label="Save"
                            onClick={() => toast.success('Response saved!')}
                            colors={colors}
                            isDark={isDark}
                        />
                    </div>
                )}
            </div>
        </motion.div>
    );
};

const ActionButton = ({ icon, label, onClick, colors, isDark, active }) => (
    <button
        onClick={onClick}
        style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            padding: '5px 10px',
            background: active
                ? (isDark ? 'rgba(37,99,235,0.15)' : '#EFF6FF')
                : 'transparent',
            border: `1px solid ${active ? colors.primary : colors.border}`,
            borderRadius: '8px',
            color: active ? colors.primary : colors.textSecondary,
            fontSize: '11px',
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: "'Inter', sans-serif",
            transition: 'all 0.2s ease',
        }}
        onMouseEnter={(e) => {
            if (!active) {
                e.currentTarget.style.borderColor = colors.primary;
                e.currentTarget.style.color = colors.primary;
            }
        }}
        onMouseLeave={(e) => {
            if (!active) {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.color = colors.textSecondary;
            }
        }}
    >
        {icon}
        {label}
    </button>
);

export default AIChatMessage;