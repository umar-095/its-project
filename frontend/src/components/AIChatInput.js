import React, { useState, useRef, useEffect } from 'react';
import { FiSend, FiMic, FiMicOff, FiZap } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';

const AIChatInput = ({ onSend, disabled, isStreaming }) => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [input, setInput] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const textareaRef = useRef(null);
    const recognitionRef = useRef(null);

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
        primary: '#2563EB',
        teal: '#0D9488',
    };

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
        }
    }, [input]);

    // Voice recognition setup
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInput(prev => prev + (prev ? ' ' : '') + transcript);
            toast.success('Voice captured!');
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (event.error === 'not-allowed') {
                toast.error('Microphone access denied');
            } else if (event.error === 'no-speech') {
                toast.error('No speech detected');
            } else {
                toast.error('Voice recognition failed');
            }
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
        };
    }, []);

    const handleSend = () => {
        if (!input.trim() || disabled || isStreaming) return;
        onSend(input.trim());
        setInput('');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const toggleVoice = () => {
        if (!recognitionRef.current) {
            toast.error('Voice recognition not supported in this browser');
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (error) {
                console.error('Failed to start recognition:', error);
                toast.error('Failed to start voice recognition');
            }
        }
    };

    const canSend = input.trim() && !disabled && !isStreaming;

    return (
        <div style={{
            padding: '16px 24px 20px',
            background: colors.surface,
            borderTop: `1px solid ${colors.border}`,
            position: 'sticky',
            bottom: 0,
            zIndex: 10,
        }}>
            <div style={{
                maxWidth: '900px',
                margin: '0 auto',
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: '8px',
                    background: colors.bg,
                    borderRadius: '18px',
                    padding: '8px 8px 8px 16px',
                    border: `1.5px solid ${isFocused ? colors.primary : colors.border}`,
                    boxShadow: isFocused
                        ? '0 4px 20px rgba(37,99,235,0.15)'
                        : '0 2px 8px rgba(0,0,0,0.04)',
                    transition: 'all 0.2s ease',
                }}>
                    <textarea
                        ref={textareaRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        placeholder={isStreaming ? 'AI is typing...' : 'Ask anything about C++ programming...'}
                        disabled={disabled || isStreaming}
                        rows={1}
                        style={{
                            flex: 1,
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            color: colors.text,
                            fontSize: '15px',
                            fontFamily: "'Inter', sans-serif",
                            resize: 'none',
                            minHeight: '24px',
                            maxHeight: '200px',
                            padding: '8px 0',
                            lineHeight: 1.5,
                        }}
                    />

                    {/* Voice Button */}
                    <button
                        onClick={toggleVoice}
                        disabled={disabled || isStreaming}
                        title={isListening ? 'Stop listening' : 'Voice input'}
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '12px',
                            border: 'none',
                            background: isListening
                                ? 'linear-gradient(135deg, #EF4444, #DC2626)'
                                : 'transparent',
                            color: isListening ? '#FFFFFF' : colors.textSecondary,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: disabled ? 'not-allowed' : 'pointer',
                            flexShrink: 0,
                            transition: 'all 0.2s ease',
                            animation: isListening ? 'pulse 1.5s ease-in-out infinite' : 'none',
                        }}
                        onMouseEnter={(e) => {
                            if (!isListening && !disabled) {
                                e.currentTarget.style.background = isDark ? '#1E293B' : '#F1F5F9';
                                e.currentTarget.style.color = colors.primary;
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!isListening && !disabled) {
                                e.currentTarget.style.background = 'transparent';
                                e.currentTarget.style.color = colors.textSecondary;
                            }
                        }}
                    >
                        {isListening ? <FiMicOff size={18} /> : <FiMic size={18} />}
                    </button>

                    {/* Send Button */}
                    <button
                        onClick={handleSend}
                        disabled={!canSend}
                        title="Send message (Enter)"
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '12px',
                            border: 'none',
                            background: canSend
                                ? 'linear-gradient(135deg, #2563EB, #0D9488)'
                                : colors.border,
                            color: canSend ? '#FFFFFF' : colors.textMuted,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: canSend ? 'pointer' : 'not-allowed',
                            flexShrink: 0,
                            transition: 'all 0.2s ease',
                            boxShadow: canSend ? '0 4px 12px rgba(37,99,235,0.25)' : 'none',
                        }}
                        onMouseEnter={(e) => {
                            if (canSend) {
                                e.currentTarget.style.transform = 'translateY(-1px)';
                                e.currentTarget.style.boxShadow = '0 6px 20px rgba(37,99,235,0.35)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (canSend) {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(37,99,235,0.25)';
                            }
                        }}
                    >
                        {isStreaming ? (
                            <div style={{
                                width: '16px',
                                height: '16px',
                                border: '2px solid rgba(255,255,255,0.3)',
                                borderTop: '2px solid #FFFFFF',
                                borderRadius: '50%',
                                animation: 'spin 0.8s linear infinite',
                            }} />
                        ) : (
                            <FiSend size={18} />
                        )}
                    </button>
                </div>

                {/* Footer hint */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '8px',
                    fontSize: '11px',
                    color: colors.textMuted,
                    paddingLeft: '4px',
                    paddingRight: '4px',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FiZap size={11} />
                        Powered by Google Gemini · Recent topic results may inform replies. AI can err; don’t share sensitive data.
                    </div>
                    <div>
                        <kbd style={{
                            padding: '1px 5px',
                            borderRadius: '4px',
                            background: colors.bg,
                            border: `1px solid ${colors.border}`,
                            fontSize: '10px',
                            fontFamily: 'monospace',
                        }}>Enter</kbd> to send • <kbd style={{
                            padding: '1px 5px',
                            borderRadius: '4px',
                            background: colors.bg,
                            border: `1px solid ${colors.border}`,
                            fontSize: '10px',
                            fontFamily: 'monospace',
                        }}>Shift + Enter</kbd> for new line
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }
            `}</style>
        </div>
    );
};

export default AIChatInput;