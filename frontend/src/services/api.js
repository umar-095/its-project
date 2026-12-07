import axios from 'axios';

const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
    headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ============================================
// AUTH APIs
// ============================================
export const authAPI = {
    sendOTP: (email) => api.post('/auth/send-otp', { email }),
    verifyOTP: (email, otp) => api.post('/auth/verify-otp', { email, otp }),
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/me'),
    forgotPassword: (email, role) => api.post('/auth/forgot-password', { email, role }),
    verifyResetOTP: (data) => api.post('/auth/verify-reset-otp', data),
    resetPassword: (data) => api.post('/auth/reset-password', data),
    changePassword: (data) => api.post('/auth/change-password', data),
    updateProfile: (data) => api.put('/auth/update-profile', data),
};

// ============================================
// QUIZ APIs
// ============================================
export const quizAPI = {
    // Get a new quiz with questions
    getQuiz: (topic) => api.get(`/quiz/start?topic=${topic || 'C%2B%2B'}`),
    
    // Start a new quiz session
    start: (options = { topic: 'C++' }) => api.get('/quiz/start', {
        params: typeof options === 'string' ? { topic: options } : options,
    }),
    
    // Evaluate a single answer (optional, for real-time feedback)
    evaluate: (data) => api.post('/quiz/evaluate', data),
    
    // Finish the quiz and get results
    finish: (data) => api.post('/quiz/finish', data),
    
    // Get quiz history
    getHistory: () => api.get('/quiz/history'),
    
    // Get a specific quiz attempt details
    getAttempt: (attemptId) => api.get(`/quiz/attempt/${attemptId}`),
};

// ============================================
// PROGRESS APIs
// ============================================
export const progressAPI = {
    // Get user progress statistics
    getProgress: () => api.get('/progress'),
    
    // Get details of a specific attempt
    getAttemptDetail: (attemptId) => api.get(`/progress/detail/${attemptId}`),
    
    // Save a quiz attempt (used when finishing quiz)
    saveAttempt: (data) => api.post('/progress/attempt', data),
    
    // Get topic-wise performance
    getTopicPerformance: () => api.get('/progress/topics'),
    
    // Get recent activity
    getRecentActivity: (limit = 10) => api.get(`/progress/recent?limit=${limit}`),
};

// ============================================
// RECOMMENDATION APIs
// ============================================
export const recommendationAPI = {
    // Generate weak-topic resource recommendations
    generate: (data = {}) => api.post('/recommendations/generate', data),
    
    // Get existing recommendations
    getRecommendations: () => api.get('/recommendations'),
    
    // Mark a recommendation as read
    markRead: (id) => api.patch(`/recommendations/${id}/read`),
    
    // Get recommendations by topic
    getByTopic: (topic) => api.get(`/recommendations/topic/${topic}`),
};

// ============================================
// EXPLANATION APIs
// ============================================
export const explanationAPI = {
    generate: (data = {}) => api.post('/explanation/generate', data),
    batch: (questions = []) => api.post('/explanation/batch', { questions }),
    byQuestion: (questionText, correctAnswer) => api.get('/explanation/by-question', {
        params: { questionText, correctAnswer }
    }),
    cacheStats: () => api.get('/explanation/cache-stats'),
    generateForAttempt: (attemptId, questionId) => api.post('/explanations/generate', { attemptId, questionId }),
    getForAttempt: (attemptId) => api.get(`/explanations/attempt/${attemptId}`),
};

// ============================================
// NOTIFICATION APIs
// ============================================
export const notificationAPI = {
    // Get notifications (optionally only unread)
    getNotifications: (unreadOnly = false) => api.get(`/notifications?unread=${unreadOnly}`),
    
    // Mark a single notification as read
    markAsRead: (id) => api.patch(`/notifications/${id}/read`),
    
    // Mark all notifications as read
    markAllAsRead: () => api.patch('/notifications/read-all'),
    
    // Delete a notification
    deleteNotification: (id) => api.delete(`/notifications/${id}`),
};

// ============================================
// FEEDBACK APIs
// ============================================
export const feedbackAPI = {
    // Submit user feedback
    submit: (data) => api.post('/feedback', data),
    
    // Get all feedback (admin)
    getAll: () => api.get('/feedback'),
    
    // Get user's own feedback
    getMyFeedback: () => api.get('/feedback/me'),
    
    // Delete feedback (admin)
    delete: (id) => api.delete(`/feedback/${id}`),
};

// ============================================
// ADMIN APIs
// ============================================
export const adminAPI = {
    // User management
    getUsers: (params) => api.get('/admin/users', { params }),
    getReportUsers: () => api.get('/admin/report-users'),
    getUser: (id) => api.get(`/admin/users/${id}`),
    updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
    deactivateUser: (id) => api.patch(`/admin/users/${id}/deactivate`),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
    
    // Reports
    getReport: (data) => api.post('/admin/reports', data),
    getDashboardStats: () => api.get('/admin/stats'),
    
    // Quiz management (admin)
    createQuiz: (data) => api.post('/admin/quizzes', data),
    updateQuiz: (id, data) => api.put(`/admin/quizzes/${id}`, data),
    deleteQuiz: (id) => api.delete(`/admin/quizzes/${id}`),
    getAllQuizzes: () => api.get('/admin/quizzes'),
};

// ============================================
// AUDIT APIs
// ============================================
export const auditAPI = {
    // Get audit logs (admin only)
    getLogs: (params) => api.get('/audit', { params }),
    
    // Get logs for a specific user
    getUserLogs: (userId) => api.get(`/audit/user/${userId}`),
    
    // Get logs by action type
    getByAction: (action) => api.get(`/audit/action/${action}`),
};

// ============================================
// SETTINGS APIs
// ============================================
export const settingsAPI = {
    // Get public settings (no auth required)
    getPublic: () => api.get('/settings/public'),
    
    // Get all settings (admin only)
    get: () => api.get('/settings'),
    
    // Update settings (admin only)
    update: (data) => api.put('/settings', data),
    
    // Toggle feature flags
    toggleFeature: (feature, enabled) => api.patch(`/settings/feature/${feature}`, { enabled }),
};

// ============================================
// USER APIs
// ============================================
export const userAPI = {
    // Update user profile
    updateProfile: (data) => api.put('/users/profile', data),
    
    // Change password
    changePassword: (data) => api.post('/users/change-password', data),
    
    // Upload avatar
    uploadAvatar: (file) => {
        const formData = new FormData();
        formData.append('avatar', file);
        return api.post('/users/avatar', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    
    // Delete account
    deleteAccount: () => api.delete('/users/account'),
    
    // Get user stats
    getStats: () => api.get('/users/stats'),
};

// ============================================
// AI TUTOR APIs (Gemini-powered)
// ============================================
export const aiAPI = {
    // List all chats for current user
    getChats: () => api.get('/ai/chats'),
    
    // Get single chat with all messages
    getChat: (chatId) => api.get(`/ai/chats/${chatId}`),
    
    // Toggle pin on chat
    togglePin: (chatId) => api.patch(`/ai/chats/${chatId}/pin`),
    
    // Toggle bookmark on chat
    toggleBookmark: (chatId) => api.patch(`/ai/chats/${chatId}/bookmark`),
    
    // Delete a chat
    deleteChat: (chatId) => api.delete(`/ai/chats/${chatId}`),
    
    // Generate quiz from a topic (returns JSON)
    generateQuiz: (data) => api.post('/ai/quiz/generate', data),
    
    // Get streaming URL — used with fetch + ReadableStream (not axios)
    // because axios doesn't support SSE streaming in browser
getStreamUrl: (endpoint) => `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/ai/${endpoint}`,};

// ============================================
// EXPORT ALL APIS
// ============================================
export default api;