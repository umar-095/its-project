import React, { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';
import JSCPP from 'JSCPP';
import { motion } from 'framer-motion';
import { FiPlay, FiCode, FiTerminal, FiCopy, FiCheck, FiRotateCcw, FiMaximize2, FiMinimize2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useTheme } from '../context/ThemeContext';

const DEFAULT_CODE = `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, ITS Learner!" << endl;

    int total = 0;
    for (int i = 1; i <= 5; i++) {
        total += i;
        cout << "Count: " << i << endl;
    }

    cout << "Total: " << total << endl;
    return 0;
}
`;

const JSCPP_LIMITATIONS_MESSAGE = `This playground uses JSCPP, which supports a smaller C++ subset than a full compiler.\n\nPlease avoid STL containers and headers like <vector>, <string>, <map>, <bits/stdc++.h>, and range-based loops.\nUse simple console programs with <iostream> instead.`;

const hasUnsupportedJsCppPatterns = (value) => {
    const patterns = [
        /#include\s*[<"]\s*(vector|string|bits\/stdc\+\+\.h|algorithm|map|set|queue|stack|unordered_map|fstream|sstream)[>"]/i,
        /\bstd::vector\b/i,
        /\bstd::string\b/i,
        /\bvector\s*<\s*/i,
        /\bstring\s+[A-Za-z_]/i,
        /\bfor\s*\(\s*[^;]+\s*:\s*[^)]*\)/i,
    ];

    return patterns.some((pattern) => pattern.test(value));
};

const CodeSandbox = ({ initialCode = DEFAULT_CODE, title = 'C++ Playground', examples = [] }) => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const [code, setCode] = useState(initialCode);
    const [output, setOutput] = useState('');
    const [isRunning, setIsRunning] = useState(false);
    const [copied, setCopied] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const editorRef = useRef(null);

    const colors = {
        surface: isDark ? '#141E33' : '#F8FAFC',
        surfaceAlt: isDark ? '#0D1525' : '#F1F5F9',
        border: isDark ? '#1E2D45' : '#E2E8F0',
        text: isDark ? '#E8EDF5' : '#1E293B',
        textSecondary: isDark ? '#8B9DC3' : '#64748B',
        textMuted: isDark ? '#5A6E8E' : '#94A3B8',
        terminalBg: '#0D1117',
        terminalText: '#C9D1D9',
        terminalError: '#F87171',
        terminalSuccess: '#34D399',
    };

    const handleEditorDidMount = (editor) => {
        editorRef.current = editor;
    };

    const handleRunCode = () => {
        if (!code.trim()) {
            toast.info('Please write some code first.');
            return;
        }

        if (hasUnsupportedJsCppPatterns(code)) {
            const friendlyMessage = `${JSCPP_LIMITATIONS_MESSAGE}\n\nDetected unsupported JSCPP patterns in your code.`;
            setOutput(friendlyMessage);
            setHasError(true);
            toast.warning('This sandbox supports a simpler C++ subset.');
            return;
        }

        setIsRunning(true);
        setOutput('Running...');
        setHasError(false);

        let stdout = '';

        const config = {
            stdio: {
                write: (str) => {
                    stdout += str;
                }
            },
            debug: false
        };

        setTimeout(() => {
            try {
                JSCPP.run(code, '', config);
                const finalOutput = stdout || '(Program executed successfully with no output)';
                setOutput(finalOutput);
                setHasError(false);
                toast.success('Code executed successfully!');
            } catch (error) {
                const errorMsg = error && error.message ? error.message : String(error);
                const errorOutput = `${JSCPP_LIMITATIONS_MESSAGE}\n\n${errorMsg}\n\n${stdout ? 'Partial Output:\n' + stdout : ''}`;
                setOutput(errorOutput);
                setHasError(true);
                toast.error('Code execution failed. Check the output panel.');
            } finally {
                setIsRunning(false);
            }
        }, 50);
    };

    const handleCopyCode = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        toast.info('Code copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleReset = () => {
        setCode(initialCode);
        setOutput('');
        setHasError(false);
        toast.info('Code reset to initial state.');
    };

    const handleClearOutput = () => {
        setOutput('');
        setHasError(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{
                background: colors.surface,
                borderRadius: '20px',
                border: `1px solid ${colors.border}`,
                overflow: 'hidden',
                boxShadow: isDark ? '0 10px 30px rgba(0,0,0,0.4)' : '0 10px 30px rgba(0,0,0,0.08)',
                position: isFullscreen ? 'fixed' : 'relative',
                top: isFullscreen ? 0 : 'auto',
                left: isFullscreen ? 0 : 'auto',
                right: isFullscreen ? 0 : 'auto',
                bottom: isFullscreen ? 0 : 'auto',
                zIndex: isFullscreen ? 9999 : 1,
                display: 'flex',
                flexDirection: 'column',
                height: isFullscreen ? '100vh' : 'auto',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 18px',
                    background: colors.surfaceAlt,
                    borderBottom: `1px solid ${colors.border}`,
                    flexWrap: 'wrap',
                    gap: '10px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: colors.text, fontWeight: 700, fontSize: '14px' }}>
                    <div style={{
                        width: '30px', height: '30px', borderRadius: '8px',
                        background: 'linear-gradient(135deg, #0D9488, #14B8A6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#FFFFFF'
                    }}>
                        <FiCode size={16} />
                    </div>
                    {title}
                    <span style={{
                        fontSize: '10px', fontWeight: 700, padding: '2px 8px',
                        borderRadius: '10px', background: 'rgba(13,148,136,0.15)', color: '#0D9488'
                    }}>
                        JSCPP
                    </span>
                </div>

                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleCopyCode}
                        title="Copy code"
                        style={{
                            background: 'transparent', border: `1px solid ${colors.border}`,
                            color: colors.textSecondary, cursor: 'pointer',
                            padding: '6px 10px', borderRadius: '8px',
                            display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px',
                            fontFamily: "'Inter', sans-serif",
                        }}
                    >
                        {copied ? <FiCheck size={13} /> : <FiCopy size={13} />}
                        {copied ? 'Copied' : 'Copy'}
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleReset}
                        title="Reset code"
                        style={{
                            background: 'transparent', border: `1px solid ${colors.border}`,
                            color: colors.textSecondary, cursor: 'pointer',
                            padding: '6px 10px', borderRadius: '8px',
                            display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px',
                            fontFamily: "'Inter', sans-serif",
                        }}
                    >
                        <FiRotateCcw size={13} /> Reset
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsFullscreen(!isFullscreen)}
                        title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                        style={{
                            background: 'transparent', border: `1px solid ${colors.border}`,
                            color: colors.textSecondary, cursor: 'pointer',
                            padding: '6px 10px', borderRadius: '8px',
                            display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px',
                            fontFamily: "'Inter', sans-serif",
                        }}
                    >
                        {isFullscreen ? <FiMinimize2 size={13} /> : <FiMaximize2 size={13} />}
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05, boxShadow: '0 4px 15px rgba(13,148,136,0.4)' }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleRunCode}
                        disabled={isRunning}
                        style={{
                            background: 'linear-gradient(135deg, #0D9488, #14B8A6)',
                            color: '#FFFFFF', border: 'none', borderRadius: '8px',
                            padding: '8px 18px', cursor: isRunning ? 'wait' : 'pointer',
                            display: 'flex', alignItems: 'center', gap: '6px',
                            fontSize: '13px', fontWeight: 700,
                            fontFamily: "'Inter', sans-serif",
                            opacity: isRunning ? 0.6 : 1,
                        }}
                    >
                        <FiPlay size={14} /> {isRunning ? 'Running...' : 'Run'}
                    </motion.button>
                </div>
            </div>

            {examples.length > 0 && (
                <div style={{
                    display: 'flex', flexWrap: 'wrap', gap: '6px',
                    padding: '10px 18px',
                    background: colors.surfaceAlt,
                    borderBottom: `1px solid ${colors.border}`,
                }}>
                    <span style={{
                        fontSize: '11px', color: colors.textMuted,
                        alignSelf: 'center', marginRight: '6px', fontWeight: 600,
                    }}>
                        Quick examples:
                    </span>
                    {examples.map((ex, i) => (
                        <motion.button
                            key={i}
                            whileHover={{ scale: 1.05, y: -1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                                if (code !== initialCode && !window.confirm('Replace current code with example?')) return;
                                setCode(ex.code);
                                setOutput('');
                                toast.info(`Loaded: ${ex.label}`);
                            }}
                            style={{
                                padding: '5px 12px',
                                borderRadius: '999px',
                                border: `1px solid ${colors.border}`,
                                background: 'transparent',
                                color: colors.textSecondary,
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                            }}
                        >
                            {ex.label}
                        </motion.button>
                    ))}
                </div>
            )}

            <div style={{ height: isFullscreen ? '55vh' : '340px', width: '100%' }}>
                <Editor
                    height="100%"
                    language="cpp"
                    theme={isDark ? 'vs-dark' : 'light'}
                    value={code}
                    onChange={(value) => setCode(value || '')}
                    onMount={handleEditorDidMount}
                    options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        fontFamily: "'Fira Code', 'Courier New', monospace",
                        tabSize: 4,
                        insertSpaces: true,
                        wordWrap: 'on',
                        padding: { top: 16, bottom: 16 },
                        lineNumbersMinChars: 3,
                        renderLineHighlight: 'all',
                        smoothScrolling: true,
                    }}
                    loading={<div style={{ color: colors.textSecondary, padding: '20px' }}>Loading editor...</div>}
                />
            </div>

            <div style={{ borderTop: `1px solid ${colors.border}`, display: 'flex', flexDirection: 'column' }}>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 18px',
                        background: colors.surfaceAlt,
                        borderBottom: `1px solid ${colors.border}`,
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: colors.textSecondary, fontWeight: 700, fontSize: '12px' }}>
                        <FiTerminal size={13} /> Output
                    </div>
                    <button
                        onClick={handleClearOutput}
                        style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: colors.textMuted, fontSize: '11px',
                            fontFamily: "'Inter', sans-serif",
                        }}
                    >
                        Clear
                    </button>
                </div>
                <pre
                    style={{
                        margin: 0,
                        padding: '16px 20px',
                        background: colors.terminalBg,
                        color: hasError ? colors.terminalError : colors.terminalText,
                        minHeight: '80px',
                        maxHeight: isFullscreen ? '40vh' : '220px',
                        overflowY: 'auto',
                        fontFamily: "'Fira Code', 'Courier New', monospace",
                        fontSize: '13px',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                    }}
                >
                    {output || '> Click "Run" to execute your C++ code...'}
                </pre>
            </div>
        </motion.div>
    );
};

export default CodeSandbox;