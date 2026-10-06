import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Quiz from './pages/Quiz';
import Progress from './pages/Progress';
import Recommendations from './pages/Recommendations';
import Notifications from './pages/Notifications';
import ForgotPassword from './pages/ForgotPassword';
import Admin from './pages/Admin';
import UserManagement from './pages/UserManagement';
import AdminDashboard from './pages/admin/AdminDashboard';
import AuditLog from './pages/admin/AuditLog';
import Feedback from './pages/admin/Feedback';
import Reports from './pages/admin/Reports';
import AdminSettings from './pages/admin/Settings';
import AITutor from './pages/AITutor';
import Achievements from './pages/Achievements';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import About from './pages/About';

// Import Context Providers
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    
    if (loading) {
        return (
            <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                minHeight: '100vh',
                background: '#0F172A'
            }}>
                <div style={{
                    width: '50px', height: '50px',
                    border: '4px solid rgba(37,99,235,0.1)',
                    borderTop: '4px solid #2563EB',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                }} />
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }
    
    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }
    
    return children;
};

// Admin Route Component
const AdminRoute = ({ children }) => {
    const { isAuthenticated, isAdmin, loading } = useAuth();
    
    if (loading) {
        return (
            <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                minHeight: '100vh',
                background: '#0F172A'
            }}>
                <div style={{
                    width: '50px', height: '50px',
                    border: '4px solid rgba(37,99,235,0.1)',
                    borderTop: '4px solid #2563EB',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                }} />
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }
    
    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }
    
    if (!isAdmin) {
        return <Navigate to="/dashboard" />;
    }
    
    return children;
};

function App() {
    return (
        <AuthProvider>
            <ThemeProvider>
                <BrowserRouter>
                    <Routes>
                        {/* ===== PUBLIC ROUTES ===== */}
                        <Route path="/" element={<Landing />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/about" element={<About />} />
                        
                        {/* ===== USER PROTECTED ROUTES ===== */}
                        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                        <Route path="/quiz" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
                        <Route path="/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
                        <Route path="/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />
                        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                        <Route path="/aitutor" element={<ProtectedRoute><AITutor /></ProtectedRoute>} />
                        <Route path="/achievements" element={<ProtectedRoute><Achievements /></ProtectedRoute>} />
                        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                        
                        {/* ===== ADMIN ROUTES ===== */}
                        <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
                        <Route path="/admin/users" element={<AdminRoute><UserManagement /></AdminRoute>} />
                        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                        <Route path="/admin/audit" element={<AdminRoute><AuditLog /></AdminRoute>} />
                        <Route path="/admin/feedback" element={<AdminRoute><Feedback /></AdminRoute>} />
                        <Route path="/admin/reports" element={<AdminRoute><Reports /></AdminRoute>} />
                        <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />
                        
                        {/* ===== FALLBACK ===== */}
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </BrowserRouter>
                
                <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    hideProgressBar={false}
                    newestOnTop
                    closeOnClick
                    rtl={false}
                    pauseOnFocusLoss
                    draggable
                    pauseOnHover
                    theme="colored"
                />
            </ThemeProvider>
        </AuthProvider>
    );
}

export default App;