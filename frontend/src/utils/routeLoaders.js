export const routeLoaders = {
    landing: () => import('../pages/Landing'),
    login: () => import('../pages/Login'),
    register: () => import('../pages/Register'),
    dashboard: () => import('../pages/Dashboard'),
    quiz: () => import('../pages/Quiz'),
    progress: () => import('../pages/Progress'),
    learnPractice: () => import('../pages/LearnPractice'),
    notifications: () => import('../pages/Notifications'),
    forgotPassword: () => import('../pages/ForgotPassword'),
    admin: () => import('../pages/Admin'),
    userManagement: () => import('../pages/UserManagement'),
    adminDashboard: () => import('../pages/admin/AdminDashboard'),
    auditLog: () => import('../pages/admin/AuditLog'),
    feedback: () => import('../pages/admin/Feedback'),
    reports: () => import('../pages/admin/Reports'),
    adminProfile: () => import('../pages/admin/AdminProfile'),
    aiTutor: () => import('../pages/AITutor'),
    achievements: () => import('../pages/Achievements'),
    profile: () => import('../pages/Profile'),
    settings: () => import('../pages/Settings'),
    about: () => import('../pages/About'),
};

const routeByPath = {
    '/': 'landing',
    '/login': 'login',
    '/register': 'register',
    '/dashboard': 'dashboard',
    '/quiz': 'quiz',
    '/progress': 'progress',
    '/learn-practice': 'learnPractice',
    '/notifications': 'notifications',
    '/forgot-password': 'forgotPassword',
    '/admin': 'admin',
    '/admin/users': 'userManagement',
    '/admin/dashboard': 'adminDashboard',
    '/admin/audit': 'auditLog',
    '/admin/feedback': 'feedback',
    '/admin/reports': 'reports',
    '/admin/profile': 'adminProfile',
    '/admin/settings': 'adminProfile',
    '/aitutor': 'aiTutor',
    '/achievements': 'achievements',
    '/profile': 'profile',
    '/settings': 'settings',
    '/about': 'about',
};

export const preloadRoute = (path) => {
    const loader = routeLoaders[routeByPath[path]];
    if (!loader) return;

    loader().catch((error) => {
        console.error(`Failed to preload route "${path}":`, error);
    });
};
