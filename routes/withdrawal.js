const express = require('express');
const User = require('../models/User');
const Withdrawal = require('../models/Withdrawal');
const auth = require('../middleware/auth');

const router = express.Router();

// Request withdrawal
router.post('/request', auth, async (req, res) => {
    try {
        const { amount } = req.body;
        const user = req.user;

        // Check minimum withdrawal amount
        if (amount < 5000) {
            return res.status(400).json({ 
                error: 'Minimum withdrawal amount is ₦5,000' 
            });
        }

        // Check if user has sufficient balance
        if (user.balance < amount) {
            return res.status(400).json({ 
                error: 'Insufficient balance' 
            });
        }

        // Check if user has bank details
        if (!user.bankDetails || !user.bankDetails.accountNumber) {
            return res.status(400).json({ 
                error: 'Please update your bank details first' 
            });
        }

        // Create withdrawal request
        const withdrawal = new Withdrawal({
            userId: user._id,
            amount,
            bankDetails: user.bankDetails
        });
        await withdrawal.save();

        // Deduct amount from user balance
        await User.findByIdAndUpdate(user._id, {
            $inc: { balance: -amount }
        });

        res.json({
            message: 'Withdrawal request submitted successfully',
            withdrawal: {
                id: withdrawal._id,
                amount: withdrawal.amount,
                status: withdrawal.status,
                createdAt: withdrawal.createdAt
            },
            adminAccount: {
                accountNumber: process.env.ADMIN_ACCOUNT_NUMBER,
                bankName: process.env.ADMIN_BANK_NAME,
                accountName: process.env.ADMIN_ACCOUNT_NAME
            }
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get user withdrawals
router.get('/history', auth, async (req, res) => {
    try {
        const withdrawals = await Withdrawal.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({ withdrawals });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get withdrawal details
router.get('/:id', auth, async (req, res) => {
    try {
        const withdrawal = await Withdrawal.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!withdrawal) {
            return res.status(404).json({ error: 'Withdrawal not found' });
        }

        res.json({
            withdrawal,
            adminAccount: {
                accountNumber: process.env.ADMIN_ACCOUNT_NUMBER,
                bankName: process.env.ADMIN_BANK_NAME,
                accountName: process.env.ADMIN_ACCOUNT_NAME
            }
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
