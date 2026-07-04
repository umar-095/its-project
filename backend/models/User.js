const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    passwordHash: {
        type: String,
        required: [true, 'Password hash is required']
    },
    role: {
        type: String,
        enum: ['student', 'admin'],
        default: 'student'
    },
    badge: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced', null],
        default: null
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for faster email search during login
userSchema.index({ email: 1 });

const User = mongoose.model('User', userSchema);

module.exports = User;