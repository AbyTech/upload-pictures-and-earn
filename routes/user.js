const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Update user profile
router.put('/profile', auth, async (req, res) => {
    try {
        const { fullName, email } = req.body;
        
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { fullName, email },
            { new: true }
        ).select('-password');

        res.json({ user });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update bank details
router.put('/bank-details', auth, async (req, res) => {
    try {
        const { accountNumber, bankName, accountName } = req.body;
        
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { 
                bankDetails: {
                    accountNumber,
                    bankName,
                    accountName
                }
            },
            { new: true }
        ).select('-password');

        res.json({ 
            message: 'Bank details updated successfully',
            bankDetails: user.bankDetails
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update social links
router.put('/social-links', auth, async (req, res) => {
    try {
        const { socialLinks } = req.body;
        
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { socialLinks },
            { new: true }
        ).select('-password');

        res.json({ 
            message: 'Social links updated successfully',
            socialLinks: user.socialLinks
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update preferences
router.put('/preferences', auth, async (req, res) => {
    try {
        const { preferences } = req.body;
        
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { preferences },
            { new: true }
        ).select('-password');

        res.json({ 
            message: 'Preferences updated successfully',
            preferences: user.preferences
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get user statistics
router.get('/stats', auth, async (req, res) => {
    try {
        const user = req.user;
        
        res.json({
            balance: user.balance,
            totalUploads: user.totalUploads,
            totalReferrals: user.totalReferrals,
            totalTasksCompleted: user.totalTasksCompleted,
            currentStreak: user.currentStreak,
            longestStreak: user.longestStreak,
            referralCode: user.referralCode,
            profileCompletion: user.profileCompletion
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
