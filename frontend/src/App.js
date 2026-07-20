import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Quiz from './pages/Quiz';
import Recommendations from './pages/Recommendations';
import Progress from './pages/Progress';

// Protected Route – redirects to login if not authenticated
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    if (loading) {
        return (
            <div style={{
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                minHeight: '100vh', background: '#EFF6FF',
            }}>
                <div style={{
                    width: '48px', height: '48px',
                    border: '4px solid #E2E8F0',
                    borderTop: '4px solid #2563EB',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                }} />
            </div>
        );
    }
    return isAuthenticated ? children : <Navigate to="/login" />;
};

// Public Route – redirects to dashboard if already logged in
const PublicRoute = ({ children }) => {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? <Navigate to="/dashboard" /> : children;
};

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <Router>
                    <Routes>
                        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                        <Route path="/" element={<Navigate to="/dashboard" />} />
                        <Route path="*" element={<Navigate to="/dashboard" />} />
                        <Route path="/quiz" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
                        <Route path="/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />
                        <Route path="/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
                    </Routes>
                </Router>
                <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    hideProgressBar={false}
                    newestOnTop
                    closeOnClick
                    theme="colored"
                />
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;