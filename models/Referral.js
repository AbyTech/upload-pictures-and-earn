const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema({
    referrer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    referred: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    referralCode: {
        type: String,
        required: true
    },
    earnings: {
        type: Number,
        default: 200 // ₦100 per referral
    },
    status: {
        type: String,
        enum: ['Active', 'Completed'],
        default: 'Completed'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Referral', referralSchema);
