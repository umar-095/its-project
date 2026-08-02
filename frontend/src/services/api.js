import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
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

// Auth APIs
export const authAPI = {
    sendOTP: (email) => api.post('/auth/send-otp', { email }),
    verifyOTP: (email, otp) => api.post('/auth/verify-otp', { email, otp }),
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/me'),
    forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
    resetPassword: (data) => api.post('/auth/reset-password', data),
};

// Quiz APIs
export const quizAPI = {
    start: (topic) => api.get(`/quiz/start?topic=${topic || 'C%2B%2B'}`),
    evaluate: (data) => api.post('/quiz/evaluate', data),
    finish: (data) => api.post('/quiz/finish', data),
};

// Progress APIs
export const progressAPI = {
    getProgress: () => api.get('/progress'),
    getAttemptDetail: (attemptId) => api.get(`/progress/detail/${attemptId}`),
};

// Recommendation APIs
export const recommendationAPI = {
    generate: () => api.post('/recommendations/generate', {}),
    getRecommendations: () => api.get('/recommendations'),
};

// Notification APIs
export const notificationAPI = {
    getNotifications: (unreadOnly = false) => api.get(`/notifications?unread=${unreadOnly}`),
    markAsRead: (id) => api.patch(`/notifications/${id}/read`),
    markAllAsRead: () => api.patch('/notifications/read-all'),
};

// Feedback APIs
export const feedbackAPI = {
    submit: (data) => api.post('/feedback', data),
    getAll: () => api.get('/feedback'),
};

// Admin APIs
export const adminAPI = {
    getUsers: (params) => api.get('/admin/users', { params }),
    getUser: (id) => api.get(`/admin/users/${id}`),
    updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
    deactivateUser: (id) => api.patch(`/admin/users/${id}/deactivate`),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
    getReport: (data) => api.post('/admin/reports', data),
};

export const auditAPI = {
    getLogs: () => api.get('/audit'),
};

export const settingsAPI = {
    getPublic: () => api.get('/settings/public'),
    get: () => api.get('/settings'),
    update: (data) => api.put('/settings', data),
};

export default api;