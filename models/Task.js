const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['daily', 'social', 'profile', 'survey', 'watch', 'quiz', 'referral', 'upload'],
        required: true
    },
    reward: {
        type: Number,
        required: true
    },
    requirements: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    isActive: {
        type: Boolean,
        default: true
    },
    maxCompletions: {
        type: Number,
        default: 1 // -1 for unlimited
    },
    resetPeriod: {
        type: String,
        enum: ['none', 'daily', 'weekly', 'monthly'],
        default: 'none'
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'easy'
    },
    icon: {
        type: String,
        default: 'fas fa-tasks'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Task', taskSchema);
