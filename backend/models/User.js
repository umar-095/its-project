const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        lowercase: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters']
    },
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
    passwordResetTokenHash: {
        type: String,
        default: undefined,
    },
    passwordResetExpiresAt: {
        type: Date,
        default: undefined,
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

const User = mongoose.model('User', userSchema);

module.exports = User;