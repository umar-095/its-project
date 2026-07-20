import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));

// Handle 401 errors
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
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/me'),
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

export default api;