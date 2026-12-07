import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { preloadRoute, routeLoaders } from './utils/routeLoaders';

const Landing = lazy(routeLoaders.landing);
const Login = lazy(routeLoaders.login);
const Register = lazy(routeLoaders.register);
const Dashboard = lazy(routeLoaders.dashboard);
const Quiz = lazy(routeLoaders.quiz);
const Progress = lazy(routeLoaders.progress);
const LearnPractice = lazy(routeLoaders.learnPractice);
const Notifications = lazy(routeLoaders.notifications);
const ForgotPassword = lazy(routeLoaders.forgotPassword);
const Admin = lazy(routeLoaders.admin);
const UserManagement = lazy(routeLoaders.userManagement);
const AdminDashboard = lazy(routeLoaders.adminDashboard);
const AuditLog = lazy(routeLoaders.auditLog);
const Feedback = lazy(routeLoaders.feedback);
const Reports = lazy(routeLoaders.reports);
const AdminProfile = lazy(routeLoaders.adminProfile);
const AITutor = lazy(routeLoaders.aiTutor);
const Achievements = lazy(routeLoaders.achievements);
const Profile = lazy(routeLoaders.profile);
const Settings = lazy(routeLoaders.settings);
const About = lazy(routeLoaders.about);

const RoutePrefetcher = () => {
    const { pathname } = useLocation();

    React.useEffect(() => {
        const routesToPrefetch = pathname === '/'
            ? ['/login', '/register']
            : pathname === '/login' || pathname === '/register'
                ? ['/dashboard', '/admin']
                : pathname === '/dashboard'
                    ? ['/quiz', '/progress', '/learn-practice', '/aitutor']
                    : pathname === '/quiz' || pathname === '/learn-practice' || pathname === '/progress'
                        ? ['/dashboard', '/quiz']
                        : pathname.startsWith('/admin')
                            ? ['/admin/dashboard', '/admin/users', '/admin/reports', '/admin/feedback', '/admin/profile']
                            : [];

        if (routesToPrefetch.length === 0) return undefined;

        let idleId;
        let timeoutId;
        const prefetch = () => routesToPrefetch.forEach(preloadRoute);

        if (window.requestIdleCallback) {
            idleId = window.requestIdleCallback(prefetch, { timeout: 2500 });
        } else {
            timeoutId = window.setTimeout(prefetch, 1000);
        }

        return () => {
            if (idleId !== undefined && window.cancelIdleCallback) {
                window.cancelIdleCallback(idleId);
            }
            if (timeoutId !== undefined) {
                window.clearTimeout(timeoutId);
            }
        };
    }, [pathname]);

    return null;
};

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
                    <RoutePrefetcher />
                    <Suspense fallback={(
                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            minHeight: '100vh',
                            background: '#0F172A',
                        }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                border: '3px solid rgba(37,99,235,0.2)',
                                borderTop: '3px solid #2563EB',
                                borderRadius: '50%',
                                animation: 'spin 0.8s linear infinite',
                            }} />
                        </div>
                    )}>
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
                        <Route path="/learn" element={<ProtectedRoute><LearnPractice /></ProtectedRoute>} />
                        <Route path="/learn-practice" element={<ProtectedRoute><LearnPractice /></ProtectedRoute>} />
                        <Route path="/recommendations" element={<Navigate to="/learn" replace />} />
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
                        <Route path="/admin/profile" element={<AdminRoute><AdminProfile /></AdminRoute>} />
                        <Route path="/admin/settings" element={<AdminRoute><Navigate to="/admin/profile?section=settings" replace /></AdminRoute>} />
                        
                        {/* ===== FALLBACK ===== */}
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                    </Suspense>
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