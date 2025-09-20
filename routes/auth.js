const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Referral = require('../models/Referral');
const auth = require('../middleware/auth');

const router = express.Router();

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Register
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, password, referralCode } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Create new user
        const user = new User({
            fullName,
            email,
            password
        });

        // Handle referral if provided
        if (referralCode) {
            const referrer = await User.findOne({ referralCode });
            if (referrer) {
                user.referredBy = referralCode;
                await user.save();

                // Create referral record and reward referrer
                const referral = new Referral({
                    referrer: referrer._id,
                    referred: user._id,
                    referralCode
                });
                await referral.save();

                // Add referral bonus to referrer
                referrer.balance += 100;
                referrer.totalReferrals += 1;
                await referrer.save();
            }
        } else {
            await user.save();
        }

        const token = generateToken(user._id);
        
        res.status(201).json({
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                balance: user.balance,
                referralCode: user.referralCode
            }
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const token = generateToken(user._id);
        
        res.json({
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                balance: user.balance,
                totalUploads: user.totalUploads,
                totalReferrals: user.totalReferrals,
                referralCode: user.referralCode,
                profilePicture: user.profilePicture
            }
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get current user
router.get('/me', auth, async (req, res) => {
    res.json({
        user: {
            id: req.user._id,
            fullName: req.user.fullName,
            email: req.user.email,
            balance: req.user.balance,
            totalUploads: req.user.totalUploads,
            totalReferrals: req.user.totalReferrals,
            referralCode: req.user.referralCode,
            profilePicture: req.user.profilePicture,
            bankDetails: req.user.bankDetails
        }
    });
});

module.exports = router;
