const mongoose = require('mongoose');

const dailyLoginSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: String, // YYYY-MM-DD format
        required: true
    },
    loginCount: {
        type: Number,
        default: 1
    },
    bonusEarned: {
        type: Number,
        default: 0
    },
    streakCount: {
        type: Number,
        default: 1
    },
    lastLoginTime: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Compound index for user and date
dailyLoginSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('DailyLogin', dailyLoginSchema);
