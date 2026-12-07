const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quiz');
const progressRoutes = require('./routes/progress');
const recommendationRoutes = require('./routes/recommendation');
const adminRoutes = require('./routes/admin');
const notificationRoutes = require('./routes/notification');
const feedbackRoutes = require('./routes/feedback');
const settingsRoutes = require('./routes/settings');
const auditLogRoutes = require('./routes/auditLog');
const aiTutorRoutes = require('./routes/aiTutor');
const explanationRoutes = require('./routes/explanation');
const explanationsRoutes = require('./routes/explanations');

// Import Socket.IO setup
const { initSocket, sendNotification } = require('./socket/socket');

const app = express();

// Create HTTP server (needed for Socket.IO)
const server = http.createServer(app);

// Initialize Socket.IO
const io = initSocket(server);

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Make io and sendNotification available to routes
app.set('io', io);
app.set('sendNotification', sendNotification);

// ============================================
// API Routes
// ============================================
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/audit', auditLogRoutes);
app.use('/api/ai', aiTutorRoutes);
app.use('/api/explanation', explanationRoutes);
app.use('/api/explanations', explanationsRoutes);

// ============================================
// Root / Health check
// ============================================
app.get('/', (req, res) => {
    res.json({
        message: 'ITS Backend is running!',
        version: '1.0.0',
        endpoints: {
            register: 'POST /api/auth/register',
            login: 'POST /api/auth/login',
            profile: 'GET /api/auth/me',
            startQuiz: 'GET /api/quiz/start?topic=C++',
            evaluateAnswer: 'POST /api/quiz/evaluate',
            finishQuiz: 'POST /api/quiz/finish',
            progress: 'GET /api/progress',
            generateRecommendations: 'POST /api/recommendations/generate',
            getRecommendations: 'GET /api/recommendations',
            adminUsers: 'GET /api/admin/users',
            adminReports: 'POST /api/admin/reports',
            notifications: 'GET /api/notifications',
            aiChat: 'POST /api/ai/chat/stream',
            aiChats: 'GET /api/ai/chats',
            aiQuiz: 'POST /api/ai/quiz/generate',
            aiExamples: 'POST /api/ai/examples/stream',
            aiReview: 'POST /api/ai/review/stream'
        }
    });
});

// ============================================
// 404 handler
// ============================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// ============================================
// Global error handler
// ============================================
app.use((err, req, res, next) => {
    console.error('💥 Global error:', err.message);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});

// ============================================
// Connect to MongoDB and start server
// ============================================
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB');
        server.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`📡 API available at http://localhost:${PORT}/api`);
            console.log(`🤖 AI Tutor ready at POST /api/ai/chat/stream`);
            console.log(`🔌 WebSocket ready for real-time notifications`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB connection error:', err.message);
        process.exit(1);
    });