const mongoose = require('mongoose');

const withdrawalSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 5000 // Minimum withdrawal amount ₦5000
    },
    status: {
        type: String,
        enum: ['Pending', 'Successful', 'Failed'],
        default: 'Pending'
    },
    bankDetails: {
        accountNumber: String,
        bankName: String,
        accountName: String
    },
    paymentProof: {
        type: String,
        default: null
    },
    adminNotes: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Withdrawal', withdrawalSchema);
