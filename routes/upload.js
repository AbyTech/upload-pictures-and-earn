const express = require('express');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const Upload = require('../models/Upload');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    // Accept images only
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});

// Upload profile picture
router.post('/profile-picture', auth, upload.single('profilePicture'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Update user profile picture and add earnings
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { 
                profilePicture: `/uploads/${req.file.filename}`,
                $inc: { 
                    balance: 50, // Add ₦50 for picture upload
                    totalUploads: 1
                }
            },
            { new: true }
        ).select('-password');

        // Create upload record
        const uploadRecord = new Upload({
            userId: req.user._id,
            filename: req.file.filename,
            originalName: req.file.originalname,
            path: req.file.path,
            size: req.file.size,
            mimetype: req.file.mimetype
        });
        await uploadRecord.save();

        res.json({
            message: 'Profile picture uploaded successfully! ₦50 added to your balance.',
            profilePicture: user.profilePicture,
            balance: user.balance,
            totalUploads: user.totalUploads
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Upload general picture (for earning money)
router.post('/picture', auth, upload.single('picture'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Add earnings for picture upload
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { 
                $inc: { 
                    balance: 50, // Add ₦50 for picture upload
                    totalUploads: 1
                }
            },
            { new: true }
        ).select('-password');

        // Create upload record
        const uploadRecord = new Upload({
            userId: req.user._id,
            filename: req.file.filename,
            originalName: req.file.originalname,
            path: req.file.path,
            size: req.file.size,
            mimetype: req.file.mimetype
        });
        await uploadRecord.save();

        res.json({
            message: 'Picture uploaded successfully! ₦50 added to your balance.',
            balance: user.balance,
            totalUploads: user.totalUploads,
            upload: {
                filename: req.file.filename,
                originalName: req.file.originalname,
                path: `/uploads/${req.file.filename}`
            }
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get user uploads
router.get('/my-uploads', auth, async (req, res) => {
    try {
        const uploads = await Upload.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(20);

        res.json({ uploads });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
