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

// Import Socket.IO setup
const { initSocket, sendNotification } = require('./socket/socket');

const app = express();

// Create HTTP server (needed for Socket.IO)
const server = http.createServer(app);

// Initialize Socket.IO
const io = initSocket(server);

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Make io and sendNotification available to routes
app.set('io', io);
app.set('sendNotification', sendNotification);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/settings', require('./routes/settings'));
app.use('/api/audit', require('./routes/auditLog'));
// Test route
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
            notifications: 'GET /api/notifications'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB');
        server.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`📡 API available at http://localhost:${PORT}/api`);
            console.log(`🔌 WebSocket ready for real-time notifications`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB connection error:', err.message);
        process.exit(1);
    });
const auditLogRoutes = require('./routes/auditLog');
app.use('/api/audit', auditLogRoutes);
const settingsRoutes = require('./routes/settings');
app.use('/api/settings', settingsRoutes);