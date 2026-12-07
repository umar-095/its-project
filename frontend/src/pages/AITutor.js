import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiPlus, FiMessageSquare, FiTrash2, FiBookmark,
    FiMenu, FiX, FiCpu, FiRefreshCw,
    FiArrowLeft, FiZap, FiCode, FiSearch,
    FiMoreVertical, FiStar, FiHelpCircle
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import AIChatMessage from '../components/AIChatMessage';
import AIChatInput from '../components/AIChatInput';
import { aiAPI } from '../services/api';
import { toast } from 'react-toastify';

const AITutor = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { theme } = useTheme();
    const { token } = useAuth();
    const isDark = theme === 'dark';

    // ============================================================
    // STATE
    // ============================================================
    const [chats, setChats] = useState([]);
    const [currentChatId, setCurrentChatId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [isStreaming, setIsStreaming] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [mode, setMode] = useState('normal');
    const [menuOpenId, setMenuOpenId] = useState(null);
    const [loadingChats, setLoadingChats] = useState(true);
    const [generatingQuiz, setGeneratingQuiz] = useState(false);

    const messagesEndRef = useRef(null);
    const abortControllerRef = useRef(null);
    const currentChatIdRef = useRef(null);

    useEffect(() => {
        currentChatIdRef.current = currentChatId;
    }, [currentChatId]);

    const colors = {
        bg: isDark ? '#0F172A' : '#F8FAFC',
        surface: isDark ? '#1E293B' : '#FFFFFF',
        surfaceAlt: isDark ? '#0F172A' : '#F1F5F9',
        sidebar: isDark ? '#0A0F1E' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F1F5F9' : '#1E293B',
        textSecondary: isDark ? '#94A3B8' : '#64748B',
        textMuted: isDark ? '#64748B' : '#94A3B8',
        primary: '#2563EB',
        teal: '#0D9488',
        purple: '#7C3AED',
        pink: '#EC4899',
        gold: '#D97706',
        rose: '#EC4899',
    };

    const scrollToBottom = useCallback(() => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    useEffect(() => {
        fetchChats();
    }, []);

    const fetchChats = async () => {
        setLoadingChats(true);
        try {
            const res = await aiAPI.getChats();
            if (res.data.success) {
                setChats(res.data.data || []);
            }
        } catch (error) {
            console.error('Failed to load chats:', error);
        } finally {
            setLoadingChats(false);
        }
    };

    const loadChat = async (chatId) => {
        if (isStreaming) {
            toast.warning('Please wait for the current response to finish');
            return;
        }
        currentChatIdRef.current = chatId;
        setCurrentChatId(chatId);
        try {
            const res = await aiAPI.getChat(chatId);
            if (res.data.success) {
                setMessages(res.data.data.messages || []);
                setSidebarOpen(false);
            }
        } catch (error) {
            console.error('Failed to load chat:', error);
            toast.error('Failed to load chat');
        }
    };

    const startNewChat = () => {
        if (isStreaming) {
            toast.warning('Please wait for the current response to finish');
            return;
        }
        currentChatIdRef.current = null;
        setCurrentChatId(null);
        setMessages([]);
        setMode('normal');
        setSidebarOpen(false);
    };

    // ============================================================
    // MAIN SEND HANDLER — now supports freshContext
    // ============================================================
    const handleSend = async (text, modeOverride = null, options = {}) => {
        if (!text.trim() || isStreaming) return;

        const usedMode = modeOverride || mode;
        const { freshContext = false } = options; // ⭐ NAYA

        const userMessage = {
            role: 'user',
            content: text,
            timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, userMessage]);
        setIsStreaming(true);
        // Mode ko yahan reset NAHI karo — finally block mein karenge

        const assistantPlaceholder = {
            role: 'assistant',
            content: '',
            timestamp: new Date().toISOString(),
            isStreaming: true,
        };
        setMessages(prev => [...prev, assistantPlaceholder]);

        abortControllerRef.current = new AbortController();

        try {
            const response = await fetch(aiAPI.getStreamUrl('chat/stream'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    message: text,
                    chatId: currentChatIdRef.current,
                    mode: usedMode,
                    freshContext, // ⭐ NAYA — backend history ignore karega
                }),
                signal: abortControllerRef.current.signal,
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            let assistantContent = '';

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (!line.startsWith('data: ')) continue;
                    const payload = line.slice(6).trim();
                    if (!payload) continue;

                    let event;
                    try {
                        event = JSON.parse(payload);
                    } catch {
                        continue;
                    }

                    if (event.type === 'meta' && event.chatId) {
                        setCurrentChatId(event.chatId);
                        currentChatIdRef.current = event.chatId;
                    } else if (event.type === 'chunk') {
                        assistantContent += event.text;
                        const contentSnapshot = assistantContent;
                        setMessages(prev => {
                            const updated = [...prev];
                            const last = updated[updated.length - 1];
                            if (last && last.role === 'assistant') {
                                last.content = contentSnapshot;
                            }
                            return updated;
                        });
                    } else if (event.type === 'error') {
                        let errorMsg = event.message || 'AI error';
                        if (event.retryAfter) {
                            errorMsg += ` (Retry in ${event.retryAfter}s)`;
                        }
                        throw new Error(errorMsg);
                    }
                }
            }

            setMessages(prev => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last && last.role === 'assistant') {
                    last.isStreaming = false;
                }
                return updated;
            });

            fetchChats();

        } catch (error) {
            if (error.name === 'AbortError') {
                console.log('Stream aborted');
            } else {
                console.error('Stream error:', error);
                toast.error(error.message || 'Failed to get AI response');
                setMessages(prev => {
                    const updated = [...prev];
                    const last = updated[updated.length - 1];
                    if (last && last.role === 'assistant' && !last.content) {
                        updated.pop();
                    }
                    return updated;
                });
            }
        } finally {
            setIsStreaming(false);
            setMode('normal'); // ⭐ Reset AFTER stream completes
            abortControllerRef.current = null;
        }
    };

    useEffect(() => {
        const initialQ = searchParams.get('q');
        if (initialQ && !isStreaming) {
            const timer = setTimeout(() => {
                handleSend(decodeURIComponent(initialQ));
                const nextParams = new URLSearchParams(searchParams);
                nextParams.delete('q');
                setSearchParams(nextParams, { replace: true });
            }, 600);
            return () => clearTimeout(timer);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleRegenerate = async () => {
        if (isStreaming || messages.length < 2) return;

        const reversed = [...messages].reverse();
        const lastUserIdx = reversed.findIndex(m => m.role === 'user');
        if (lastUserIdx === -1) return;

        const lastUserMessage = reversed[lastUserIdx];

        setMessages(prev => {
            const updated = [...prev];
            if (updated[updated.length - 1]?.role === 'assistant') {
                updated.pop();
            }
            if (updated[updated.length - 1]?.role === 'user') {
                updated.pop();
            }
            return updated;
        });

        setTimeout(() => {
            handleSend(lastUserMessage.content);
        }, 100);
    };

    // ============================================================
    // HELPER — Aakhri user sawal nikaalo (bina kisi appended text ke)
    // ============================================================
    const getLastUserQuestion = () => {
        const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
        return lastUserMsg?.content || '';
    };

    // ============================================================
    // QUICK ACTIONS — use chat history without repeating the last query
    // ============================================================
    const handleExplainSimpler = () => {
        if (!getLastUserQuestion()) {
            toast.info('Ask a question first');
            return;
        }
        handleSend('Please explain the concept from our conversation in the simplest way, assuming zero knowledge and using simple analogies.', 'simpler');
    };

    const handleExplainDeeper = () => {
        if (!getLastUserQuestion()) {
            toast.info('Ask a question first');
            return;
        }
        handleSend('Please provide a deep, advanced explanation of the concept from our conversation, including edge cases, memory-level details, and best practices.', 'deeper');
    };

    const handleGenerateExamples = () => {
        if (!getLastUserQuestion()) {
            toast.info('Ask about a concept first');
            return;
        }
        handleSend('Please give me 3 practical, compilable C++ code examples for the concept from our conversation.');
    };

    // ============================================================
    // QUIZ GENERATION — fixed error handling + redirect
    // ============================================================
    const handleGenerateQuiz = async () => {
        const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
        if (!lastUserMsg) {
            toast.info('Ask about a topic first');
            return;
        }
        if (generatingQuiz) return;

        setGeneratingQuiz(true);
        // Sirf saaf topic nikaalo
        const topic = lastUserMsg.content
            .replace(/^(explain|what is|what are|how does|how do|describe|tell me about)\s+/i, '')
            .replace(/[?।.!]+$/g, '')
            .slice(0, 80)
            .trim();

        try {
            const res = await aiAPI.generateQuiz({
                topic,
                count: 5,
            });

            const generatedQuiz = res.data.data;
            if (res.data.success && generatedQuiz?.quizId && generatedQuiz.questionCount > 0) {
                const personalization = generatedQuiz.basedOnPerformance
                    ? `matched to your recent results (${generatedQuiz.difficulty})`
                    : `created at ${generatedQuiz.difficulty} difficulty`;
                toast.success(`Generated ${generatedQuiz.questionCount} questions, ${personalization}.`);

                setTimeout(() => {
                    navigate(`/quiz?source=ai&quizId=${encodeURIComponent(generatedQuiz.quizId)}`);
                }, 1200);
            } else {
                toast.error(res.data.message || 'Failed to generate quiz. Please try again.');
            }
        } catch (error) {
            console.error('Generate quiz error:', error);
            const msg = error.response?.data?.message
                || error.message
                || 'Failed to generate quiz. Please try again.';
            toast.error(msg);
        } finally {
            setGeneratingQuiz(false);
        }
    };

    const handlePin = async (chatId, e) => {
        e.stopPropagation();
        try {
            await aiAPI.togglePin(chatId);
            setChats(prev => prev.map(c =>
                c.id === chatId ? { ...c, isPinned: !c.isPinned } : c
            ).sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0)));
            toast.success('Pin updated');
        } catch (error) {
            toast.error('Failed to update pin');
        }
        setMenuOpenId(null);
    };

    const handleBookmark = async (chatId, e) => {
        e.stopPropagation();
        try {
            await aiAPI.toggleBookmark(chatId);
            setChats(prev => prev.map(c =>
                c.id === chatId ? { ...c, isBookmarked: !c.isBookmarked } : c
            ));
            toast.success('Bookmark updated');
        } catch (error) {
            toast.error('Failed to update bookmark');
        }
        setMenuOpenId(null);
    };

    const handleDelete = async (chatId, e) => {
        e.stopPropagation();
        if (!window.confirm('Delete this chat? This cannot be undone.')) return;
        try {
            await aiAPI.deleteChat(chatId);
            setChats(prev => prev.filter(c => c.id !== chatId));
            if (currentChatId === chatId) {
                startNewChat();
            }
            toast.success('Chat deleted');
        } catch (error) {
            toast.error('Failed to delete chat');
        }
        setMenuOpenId(null);
    };

    const filteredChats = chats.filter(c =>
        c.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const pinnedChats = filteredChats.filter(c => c.isPinned);
    const regularChats = filteredChats.filter(c => !c.isPinned);

    return (
        <div style={{ minHeight: '100vh', background: colors.bg, display: 'flex', flexDirection: 'column' }}>
            <Navbar />

            <div style={{
                flex: 1,
                display: 'flex',
                height: 'calc(100vh - 72px)',
                overflow: 'hidden',
                position: 'relative',
            }}>
                <AnimatePresence>
                    {sidebarOpen && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setSidebarOpen(false)}
                                className="ai-sidebar-overlay"
                                style={{
                                    position: 'fixed',
                                    inset: 0,
                                    background: 'rgba(0,0,0,0.5)',
                                    zIndex: 99,
                                    display: 'none',
                                }}
                            />
                            <motion.aside
                                initial={{ x: -320, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: -320, opacity: 0 }}
                                transition={{ duration: 0.25, ease: 'easeOut' }}
                                className="ai-sidebar"
                                style={{
                                    width: '300px',
                                    background: colors.sidebar,
                                    borderRight: `1px solid ${colors.border}`,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    flexShrink: 0,
                                    zIndex: 100,
                                }}
                            >
                                <div style={{ padding: '16px', borderBottom: `1px solid ${colors.border}` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{
                                                width: '32px', height: '32px',
                                                borderRadius: '10px',
                                                background: 'linear-gradient(135deg, #7C3AED, #EC4899)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            }}>
                                                <FiCpu size={16} color="#fff" />
                                            </div>
                                            <div>
                                                <p style={{ fontSize: '14px', fontWeight: 700, color: colors.text, margin: 0 }}>
                                                    AI Tutor
                                                </p>
                                                <p style={{ fontSize: '10px', color: colors.textMuted, margin: 0 }}>
                                                    Google Gemini
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setSidebarOpen(false)}
                                            style={{
                                                background: 'none', border: 'none',
                                                color: colors.textSecondary, cursor: 'pointer',
                                                padding: '4px', display: 'flex',
                                            }}
                                        >
                                            <FiX size={18} />
                                        </button>
                                    </div>

                                    <button
                                        onClick={startNewChat}
                                        style={{
                                            width: '100%',
                                            padding: '10px 14px',
                                            background: 'linear-gradient(135deg, #7C3AED, #EC4899)',
                                            color: '#FFFFFF',
                                            border: 'none',
                                            borderRadius: '10px',
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            fontFamily: "'Inter', sans-serif",
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            boxShadow: '0 4px 12px rgba(124,58,237,0.25)',
                                            transition: 'all 0.2s ease',
                                        }}
                                    >
                                        <FiPlus size={16} /> New Chat
                                    </button>

                                    <div style={{ position: 'relative', marginTop: '12px' }}>
                                        <FiSearch
                                            size={14}
                                            style={{
                                                position: 'absolute',
                                                left: '12px',
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                color: colors.textMuted,
                                            }}
                                        />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search chats..."
                                            style={{
                                                width: '100%',
                                                padding: '8px 12px 8px 34px',
                                                background: colors.surfaceAlt,
                                                border: `1px solid ${colors.border}`,
                                                borderRadius: '10px',
                                                color: colors.text,
                                                fontSize: '13px',
                                                fontFamily: "'Inter', sans-serif",
                                                outline: 'none',
                                            }}
                                        />
                                    </div>
                                </div>

                                <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
                                    {loadingChats ? (
                                        <div style={{ padding: '20px', textAlign: 'center' }}>
                                            <div style={{
                                                width: '20px', height: '20px',
                                                border: `2px solid ${colors.border}`,
                                                borderTop: `2px solid ${colors.primary}`,
                                                borderRadius: '50%',
                                                animation: 'spin 0.8s linear infinite',
                                                margin: '0 auto',
                                            }} />
                                        </div>
                                    ) : filteredChats.length === 0 ? (
                                        <div style={{ padding: '30px 20px', textAlign: 'center' }}>
                                            <FiMessageSquare size={32} color={colors.textMuted} style={{ opacity: 0.3, marginBottom: '8px' }} />
                                            <p style={{ fontSize: '12px', color: colors.textMuted, margin: 0 }}>
                                                {searchQuery ? 'No matching chats' : 'No chats yet. Start a conversation!'}
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            {pinnedChats.length > 0 && (
                                                <>
                                                    <p style={{
                                                        fontSize: '10px', fontWeight: 700,
                                                        color: colors.textMuted,
                                                        padding: '10px 8px 6px',
                                                        textTransform: 'uppercase',
                                                        letterSpacing: '0.5px',
                                                        margin: 0,
                                                    }}>
                                                        📌 Pinned
                                                    </p>
                                                    {pinnedChats.map(chat => (
                                                        <ChatListItem
                                                            key={chat.id}
                                                            chat={chat}
                                                            isActive={currentChatId === chat.id}
                                                            onClick={() => loadChat(chat.id)}
                                                            onPin={(e) => handlePin(chat.id, e)}
                                                            onBookmark={(e) => handleBookmark(chat.id, e)}
                                                            onDelete={(e) => handleDelete(chat.id, e)}
                                                            menuOpen={menuOpenId === chat.id}
                                                            setMenuOpen={(v) => setMenuOpenId(v ? chat.id : null)}
                                                            colors={colors}
                                                            isDark={isDark}
                                                        />
                                                    ))}
                                                </>
                                            )}

                                            {regularChats.length > 0 && (
                                                <>
                                                    {pinnedChats.length > 0 && (
                                                        <p style={{
                                                            fontSize: '10px', fontWeight: 700,
                                                            color: colors.textMuted,
                                                            padding: '10px 8px 6px',
                                                            textTransform: 'uppercase',
                                                            letterSpacing: '0.5px',
                                                            margin: 0,
                                                        }}>
                                                            Recent
                                                        </p>
                                                    )}
                                                    {regularChats.map(chat => (
                                                        <ChatListItem
                                                            key={chat.id}
                                                            chat={chat}
                                                            isActive={currentChatId === chat.id}
                                                            onClick={() => loadChat(chat.id)}
                                                            onPin={(e) => handlePin(chat.id, e)}
                                                            onBookmark={(e) => handleBookmark(chat.id, e)}
                                                            onDelete={(e) => handleDelete(chat.id, e)}
                                                            menuOpen={menuOpenId === chat.id}
                                                            setMenuOpen={(v) => setMenuOpenId(v ? chat.id : null)}
                                                            colors={colors}
                                                            isDark={isDark}
                                                        />
                                                    ))}
                                                </>
                                            )}
                                        </>
                                    )}
                                </div>

                                <div style={{
                                    padding: '12px 16px',
                                    borderTop: `1px solid ${colors.border}`,
                                    fontSize: '11px',
                                    color: colors.textMuted,
                                    textAlign: 'center',
                                }}>
                                    <FiZap size={11} style={{ display: 'inline', marginRight: '4px' }} />
                                    ITS AI Tutor
                                </div>
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <div style={{
                        padding: '12px 20px',
                        borderBottom: `1px solid ${colors.border}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: colors.surface,
                        flexShrink: 0,
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {!sidebarOpen && (
                                <button
                                    onClick={() => setSidebarOpen(true)}
                                    style={{
                                        background: 'none',
                                        border: `1px solid ${colors.border}`,
                                        borderRadius: '10px',
                                        padding: '8px 10px',
                                        cursor: 'pointer',
                                        color: colors.text,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontSize: '13px',
                                        fontFamily: "'Inter', sans-serif",
                                    }}
                                >
                                    <FiMenu size={16} />
                                    <span className="ai-sidebar-btn-text">Chats</span>
                                </button>
                            )}
                            <div>
                                <h1 style={{
                                    fontSize: '16px',
                                    fontWeight: 700,
                                    color: colors.text,
                                    margin: 0,
                                    letterSpacing: '-0.2px',
                                }}>
                                    AI Tutor
                                </h1>
                                <p style={{
                                    fontSize: '11px',
                                    color: colors.textMuted,
                                    margin: 0,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                }}>
                                    <span style={{
                                        width: '6px',
                                        height: '6px',
                                        borderRadius: '50%',
                                        background: isStreaming ? '#F59E0B' : '#10B981',
                                        display: 'inline-block',
                                        animation: isStreaming ? 'blink 1s ease-in-out infinite' : 'none',
                                    }} />
                                    {isStreaming ? 'Synthesizing...' : 'Online'}
                                </p>
                            </div>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/dashboard')}
                            style={{
                                background: 'none',
                                border: `1px solid ${colors.border}`,
                                borderRadius: '10px',
                                padding: '8px 14px',
                                cursor: 'pointer',
                                color: colors.textSecondary,
                                fontSize: '12px',
                                fontFamily: "'Inter', sans-serif",
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                            }}
                        >
                            <FiArrowLeft size={14} />
                            <span className="ai-back-btn-text">Dashboard</span>
                        </motion.button>
                    </div>

                    <div style={{
                        flex: 1,
                        overflowY: 'auto',
                        padding: '0 20px',
                    }}>
                        <div style={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}>
                            {messages.length === 0 ? (
                                <WelcomeScreen
                                    colors={colors}
                                    isDark={isDark}
                                    onPromptClick={(prompt) => handleSend(prompt)}
                                />
                            ) : (
                                <>
                                    {messages.map((msg, i) => (
                                        <AIChatMessage
                                            key={i}
                                            message={msg}
                                            isLast={i === messages.length - 1 && msg.role === 'assistant'}
                                            onRegenerate={handleRegenerate}
                                        />
                                    ))}
                                    <div ref={messagesEndRef} style={{ height: '20px' }} />
                                </>
                            )}
                        </div>
                    </div>

                    {messages.length > 0 && (
                        <div style={{
                            padding: '8px 20px',
                            background: colors.surface,
                            borderTop: `1px solid ${colors.border}`,
                            display: 'flex',
                            gap: '8px',
                            flexWrap: 'wrap',
                            justifyContent: 'center',
                        }}>
                            <QuickAction
                                icon={<FiCode size={13} />}
                                label="Explain Simpler"
                                onClick={handleExplainSimpler}
                                disabled={isStreaming}
                                colors={colors}
                                isDark={isDark}
                            />
                            <QuickAction
                                icon={<FiStar size={13} />}
                                label="Explain Deeper"
                                onClick={handleExplainDeeper}
                                disabled={isStreaming}
                                colors={colors}
                                isDark={isDark}
                            />
                            <QuickAction
                                icon={generatingQuiz ? <FiRefreshCw size={13} style={{ animation: 'spin 0.8s linear infinite' }} /> : <FiHelpCircle size={13} />}
                                label={generatingQuiz ? 'Generating...' : 'Generate Quiz'}
                                onClick={handleGenerateQuiz}
                                disabled={isStreaming || generatingQuiz}
                                colors={colors}
                                isDark={isDark}
                            />
                            <QuickAction
                                icon={<FiCode size={13} />}
                                label="Examples"
                                onClick={handleGenerateExamples}
                                disabled={isStreaming}
                                colors={colors}
                                isDark={isDark}
                            />
                        </div>
                    )}

                    <AIChatInput
                        onSend={handleSend}
                        disabled={false}
                        isStreaming={isStreaming}
                    />
                </div>
            </div>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                @keyframes blink {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }

                @media (max-width: 768px) {
                    .ai-sidebar-overlay { display: block !important; }
                    .ai-sidebar {
                        position: fixed !important;
                        top: 0;
                        left: 0;
                        bottom: 0;
                        width: 280px !important;
                        max-width: 85vw;
                    }
                    .ai-sidebar-btn-text { display: none; }
                    .ai-back-btn-text { display: none; }
                }

                @media (min-width: 769px) {
                    .ai-sidebar-overlay { display: none !important; }
                }
            `}</style>
        </div>
    );
};

// ============================================================
// CHAT LIST ITEM
// ============================================================
const ChatListItem = ({ chat, isActive, onClick, onPin, onBookmark, onDelete, menuOpen, setMenuOpen, colors, isDark }) => {
    return (
        <div
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                borderRadius: '10px',
                background: isActive
                    ? (isDark ? 'rgba(124,58,237,0.15)' : '#F5F3FF')
                    : 'transparent',
                cursor: 'pointer',
                marginBottom: '2px',
                position: 'relative',
                transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = colors.surfaceAlt;
            }}
            onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.background = 'transparent';
            }}
        >
            <FiMessageSquare
                size={14}
                color={isActive ? colors.purple : colors.textMuted}
                style={{ flexShrink: 0 }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                    fontSize: '13px',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? colors.purple : colors.text,
                    margin: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                }}>
                    {chat.title || 'New Chat'}
                </p>
                <p style={{
                    fontSize: '10px',
                    color: colors.textMuted,
                    margin: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                }}>
                    {chat.messageCount || 0} messages
                </p>
            </div>

            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(!menuOpen);
                }}
                style={{
                    background: 'none',
                    border: 'none',
                    color: colors.textMuted,
                    cursor: 'pointer',
                    padding: '2px',
                    opacity: menuOpen ? 1 : 0,
                    transition: 'opacity 0.15s ease',
                    flexShrink: 0,
                }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                className="chat-menu-btn"
            >
                <FiMoreVertical size={14} />
            </button>

            {menuOpen && (
                <>
                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpen(false);
                        }}
                        style={{ position: 'fixed', inset: 0, zIndex: 100 }}
                    />
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            position: 'absolute',
                            right: '8px',
                            top: '100%',
                            background: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: '10px',
                            padding: '4px',
                            minWidth: '140px',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                            zIndex: 101,
                        }}
                    >
                        <MenuButton
                            icon={<FiStar size={13} />}
                            label={chat.isPinned ? 'Unpin' : 'Pin'}
                            onClick={onPin}
                            colors={colors}
                        />
                        <MenuButton
                            icon={<FiBookmark size={13} />}
                            label={chat.isBookmarked ? 'Remove Bookmark' : 'Bookmark'}
                            onClick={onBookmark}
                            colors={colors}
                        />
                        <div style={{ height: '1px', background: colors.border, margin: '4px 0' }} />
                        <MenuButton
                            icon={<FiTrash2 size={13} />}
                            label="Delete"
                            onClick={onDelete}
                            colors={colors}
                            danger
                        />
                    </div>
                </>
            )}
        </div>
    );
};

const MenuButton = ({ icon, label, onClick, colors, danger }) => (
    <button
        onClick={onClick}
        style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
            padding: '8px 10px',
            background: 'transparent',
            border: 'none',
            borderRadius: '6px',
            color: danger ? '#EF4444' : colors.text,
            fontSize: '12px',
            fontFamily: "'Inter', sans-serif",
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'background 0.15s ease',
        }}
        onMouseEnter={(e) => {
            e.currentTarget.style.background = danger
                ? 'rgba(239,68,68,0.1)'
                : (colors.surfaceAlt);
        }}
        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
    >
        {icon}
        {label}
    </button>
);

const QuickAction = ({ icon, label, onClick, disabled, colors, isDark }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 14px',
            background: 'transparent',
            border: `1px solid ${colors.border}`,
            borderRadius: '20px',
            color: disabled ? colors.textMuted : colors.textSecondary,
            fontSize: '12px',
            fontWeight: 500,
            fontFamily: "'Inter', sans-serif",
            cursor: disabled ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s ease',
            opacity: disabled ? 0.5 : 1,
        }}
        onMouseEnter={(e) => {
            if (!disabled) {
                e.currentTarget.style.borderColor = colors.purple;
                e.currentTarget.style.color = colors.purple;
                e.currentTarget.style.background = isDark ? 'rgba(124,58,237,0.1)' : '#F5F3FF';
            }
        }}
        onMouseLeave={(e) => {
            if (!disabled) {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.color = colors.textSecondary;
                e.currentTarget.style.background = 'transparent';
            }
        }}
    >
        {icon}
        {label}
    </button>
);

const WelcomeScreen = ({ colors, isDark, onPromptClick }) => {
    const suggestions = [
        { icon: '🎯', title: 'Explain pointers', prompt: 'Explain C++ pointers in simple terms with examples.' },
        { icon: '⚡', title: 'OOP concepts', prompt: 'Explain the four pillars of OOP in C++ with code examples.' },
        { icon: '🔬', title: 'Memory management', prompt: 'How does dynamic memory allocation work in C++? Explain with new and delete.' },
        { icon: '📚', title: 'STL containers', prompt: 'Compare vector, list, and map in C++ STL. When should I use each?' },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '60px 20px 40px',
                textAlign: 'center',
                minHeight: '50vh',
            }}
        >
            <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', bounce: 0.5, delay: 0.1 }}
                style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '24px',
                    background: 'linear-gradient(135deg, #7C3AED, #EC4899)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 20px 50px rgba(124,58,237,0.3)',
                    marginBottom: '24px',
                }}
            >
                <FiCpu size={40} color="#fff" />
            </motion.div>

            <h2 style={{
                fontSize: '28px',
                fontWeight: 800,
                color: colors.text,
                marginBottom: '8px',
                letterSpacing: '-0.5px',
            }}>
                How can I help you today?
            </h2>
            <p style={{
                fontSize: '14px',
                color: colors.textSecondary,
                marginBottom: '32px',
                maxWidth: '500px',
                lineHeight: 1.6,
            }}>
                Ask anything about C++ programming. I can explain concepts, provide code examples, debug your code, and generate practice quizzes.
            </p>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '12px',
                maxWidth: '700px',
                width: '100%',
            }}>
                {suggestions.map((s, i) => (
                    <motion.button
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.05 }}
                        whileHover={{ y: -4, boxShadow: `0 8px 25px ${colors.purple}20` }}
                        onClick={() => onPromptClick(s.prompt)}
                        style={{
                            padding: '16px',
                            background: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: '14px',
                            cursor: 'pointer',
                            textAlign: 'left',
                            fontFamily: "'Inter', sans-serif",
                            transition: 'all 0.2s ease',
                        }}
                    >
                        <div style={{ fontSize: '24px', marginBottom: '8px' }}>{s.icon}</div>
                        <p style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: colors.text,
                            margin: 0,
                        }}>
                            {s.title}
                        </p>
                    </motion.button>
                ))}
            </div>
        </motion.div>
    );
};

export default AITutor;