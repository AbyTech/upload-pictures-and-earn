const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Simple file-based database
const DB_FILE = path.join(__dirname, 'local-db.json');

// Initialize database file if it doesn't exist
const initDB = () => {
    if (!fs.existsSync(DB_FILE)) {
        const initialDB = {
            users: [],
            tasks: [],
            uploads: [],
            withdrawals: [],
            referrals: [],
            userTasks: [],
            dailyLogins: []
        };
        fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2));
    }
};

// Database helper functions
const readDB = () => {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
};

const writeDB = (data) => {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// Simple API endpoints for testing
app.get('/api/test', (req, res) => {
    res.json({ message: 'Server is running without MongoDB!', status: 'success' });
});

// Basic user registration (simplified)
app.post('/api/auth/register', (req, res) => {
    const { fullName, email, password, referralCode } = req.body;
    const db = readDB();
    
    // Check if user exists
    const existingUser = db.users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({ error: 'User already exists' });
    }
    
    const user = {
        _id: Date.now().toString(),
        fullName,
        email,
        password, // In real app, this would be hashed
        balance: 0,
        totalUploads: 0,
        totalReferrals: 0,
        totalTasksCompleted: 0,
        currentStreak: 0,
        longestStreak: 0,
        profileCompletion: 20,
        referralCode: Math.random().toString(36).substring(2, 10).toUpperCase(),
        referredBy: referralCode || null,
        bankDetails: {},
        socialLinks: {},
        preferences: { notifications: true, newsletter: false },
        createdAt: new Date().toISOString(),
        profilePicture: null,
        isActive: true
    };
    
    db.users.push(user);
    writeDB(db);
    
    // Generate simple token
    const token = Buffer.from(JSON.stringify({ userId: user._id, email: user.email })).toString('base64');
    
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
});

// Basic login
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const db = readDB();
    
    const user = db.users.find(u => u.email === email && u.password === password);
    if (!user) {
        return res.status(400).json({ error: 'Invalid credentials' });
    }
    
    const token = Buffer.from(JSON.stringify({ userId: user._id, email: user.email })).toString('base64');
    
    res.json({
        token,
        user: {
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            balance: user.balance,
            totalUploads: user.totalUploads,
            totalReferrals: user.totalReferrals,
            totalTasksCompleted: user.totalTasksCompleted,
            currentStreak: user.currentStreak,
            longestStreak: user.longestStreak,
            referralCode: user.referralCode,
            profilePicture: user.profilePicture,
            profileCompletion: user.profileCompletion,
            socialLinks: user.socialLinks,
            preferences: user.preferences,
            bankDetails: user.bankDetails,
            createdAt: user.createdAt
        }
    });
});

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Add some sample tasks
app.get('/api/tasks/available', (req, res) => {
    const sampleTasks = [
        {
            _id: '1',
            title: 'Welcome Bonus',
            description: 'Get started with a welcome bonus!',
            category: 'daily',
            reward: 50,
            icon: 'fas fa-gift',
            difficulty: 'easy',
            isCompleted: false
        },
        {
            _id: '2', 
            title: 'Upload Profile Picture',
            description: 'Add your profile picture to personalize your account',
            category: 'profile',
            reward: 50,
            icon: 'fas fa-user-circle',
            difficulty: 'easy',
            isCompleted: false
        }
    ];
    
    res.json({ tasks: sampleTasks });
});

// Initialize database
initDB();

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📝 Using local file database (no MongoDB needed)`);
    console.log(`🌐 Visit: http://localhost:${PORT}`);
    console.log(`📁 Database file: ${DB_FILE}`);
});
