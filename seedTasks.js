const mongoose = require('mongoose');
const Task = require('./models/Task');
require('dotenv').config();

const defaultTasks = [
    // Daily Tasks
    {
        title: 'Daily Login Bonus',
        description: 'Login to your account daily to earn bonus rewards!',
        category: 'daily',
        reward: 25,
        maxCompletions: 1,
        resetPeriod: 'daily',
        difficulty: 'easy',
        icon: 'fas fa-calendar-check'
    },
    {
        title: 'Daily Check-in',
        description: 'Check in daily for consecutive login streak bonuses',
        category: 'daily',
        reward: 15,
        maxCompletions: 1,
        resetPeriod: 'daily',
        difficulty: 'easy',
        icon: 'fas fa-check-circle'
    },
    
    // Profile Tasks
    {
        title: 'Add Profile Picture',
        description: 'Upload your profile picture to personalize your account',
        category: 'profile',
        reward: 50,
        maxCompletions: 1,
        resetPeriod: 'none',
        difficulty: 'easy',
        icon: 'fas fa-user-circle'
    },
    {
        title: 'Complete Profile',
        description: 'Fill out your complete profile information (80% completion required)',
        category: 'profile',
        reward: 100,
        maxCompletions: 1,
        resetPeriod: 'none',
        difficulty: 'medium',
        icon: 'fas fa-user-edit'
    },
    {
        title: 'Add Bank Details',
        description: 'Add your bank account details for easy withdrawals',
        category: 'profile',
        reward: 75,
        maxCompletions: 1,
        resetPeriod: 'none',
        difficulty: 'easy',
        icon: 'fas fa-university'
    },
    {
        title: 'Add Social Links',
        description: 'Connect your social media accounts to your profile',
        category: 'profile',
        reward: 40,
        maxCompletions: 1,
        resetPeriod: 'none',
        difficulty: 'easy',
        icon: 'fas fa-share-alt'
    },
    
    // Social Media Tasks
    {
        title: 'Follow on Facebook',
        description: 'Follow our Facebook page for updates and community',
        category: 'social',
        reward: 30,
        maxCompletions: 1,
        resetPeriod: 'none',
        difficulty: 'easy',
        icon: 'fab fa-facebook',
        requirements: { platform: 'facebook', action: 'follow' }
    },
    {
        title: 'Follow on Twitter',
        description: 'Follow us on Twitter for latest news and updates',
        category: 'social',
        reward: 30,
        maxCompletions: 1,
        resetPeriod: 'none',
        difficulty: 'easy',
        icon: 'fab fa-twitter',
        requirements: { platform: 'twitter', action: 'follow' }
    },
    {
        title: 'Share on WhatsApp',
        description: 'Share InvestEarn with your friends on WhatsApp',
        category: 'social',
        reward: 35,
        maxCompletions: 3,
        resetPeriod: 'daily',
        difficulty: 'easy',
        icon: 'fab fa-whatsapp',
        requirements: { platform: 'whatsapp', action: 'share' }
    },
    {
        title: 'Like Facebook Post',
        description: 'Like our latest Facebook post',
        category: 'social',
        reward: 20,
        maxCompletions: 5,
        resetPeriod: 'daily',
        difficulty: 'easy',
        icon: 'fas fa-thumbs-up',
        requirements: { platform: 'facebook', action: 'like' }
    },
    
    // Survey/Quiz Tasks
    {
        title: 'Complete Daily Survey',
        description: 'Answer a quick 5-question survey about your experience',
        category: 'survey',
        reward: 40,
        maxCompletions: 1,
        resetPeriod: 'daily',
        difficulty: 'easy',
        icon: 'fas fa-clipboard-list'
    },
    {
        title: 'Take Knowledge Quiz',
        description: 'Test your knowledge with our fun trivia quiz',
        category: 'quiz',
        reward: 60,
        maxCompletions: 3,
        resetPeriod: 'daily',
        difficulty: 'medium',
        icon: 'fas fa-brain'
    },
    {
        title: 'Product Feedback Survey',
        description: 'Help us improve by sharing your feedback',
        category: 'survey',
        reward: 80,
        maxCompletions: 1,
        resetPeriod: 'weekly',
        difficulty: 'medium',
        icon: 'fas fa-comment-dots'
    },
    
    // Watch Tasks
    {
        title: 'Watch Welcome Video',
        description: 'Watch our platform introduction video (2 minutes)',
        category: 'watch',
        reward: 45,
        maxCompletions: 1,
        resetPeriod: 'none',
        difficulty: 'easy',
        icon: 'fas fa-play-circle',
        requirements: { watchTime: 120 }
    },
    {
        title: 'Watch Daily Ad',
        description: 'Watch a 30-second advertisement to earn rewards',
        category: 'watch',
        reward: 25,
        maxCompletions: 5,
        resetPeriod: 'daily',
        difficulty: 'easy',
        icon: 'fas fa-tv',
        requirements: { watchTime: 30 }
    },
    {
        title: 'Watch Tutorial Videos',
        description: 'Learn how to maximize your earnings (5 minutes)',
        category: 'watch',
        reward: 85,
        maxCompletions: 1,
        resetPeriod: 'none',
        difficulty: 'medium',
        icon: 'fas fa-graduation-cap',
        requirements: { watchTime: 300 }
    },
    
    // Upload Tasks (existing)
    {
        title: 'Upload Pictures',
        description: 'Upload quality pictures to earn instant rewards',
        category: 'upload',
        reward: 50,
        maxCompletions: -1, // Unlimited
        resetPeriod: 'none',
        difficulty: 'easy',
        icon: 'fas fa-images'
    },
    
    // Referral Tasks (existing)
    {
        title: 'Refer Friends',
        description: 'Invite friends to join and earn when they sign up',
        category: 'referral',
        reward: 100,
        maxCompletions: -1, // Unlimited
        resetPeriod: 'none',
        difficulty: 'medium',
        icon: 'fas fa-users'
    },
    
    // Special/Bonus Tasks
    {
        title: 'Weekend Bonus',
        description: 'Special weekend login bonus - double rewards!',
        category: 'daily',
        reward: 50,
        maxCompletions: 1,
        resetPeriod: 'daily',
        difficulty: 'easy',
        icon: 'fas fa-gift',
        requirements: { weekendOnly: true }
    },
    {
        title: 'First Week Challenge',
        description: 'Complete 10 tasks in your first week for a big bonus!',
        category: 'profile',
        reward: 200,
        maxCompletions: 1,
        resetPeriod: 'none',
        difficulty: 'hard',
        icon: 'fas fa-trophy',
        requirements: { tasksRequired: 10, timeLimit: 7 }
    }
];

async function seedTasks() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/investment-platform');
        console.log('Connected to MongoDB');
        
        // Clear existing tasks
        await Task.deleteMany({});
        console.log('Cleared existing tasks');
        
        // Insert default tasks
        await Task.insertMany(defaultTasks);
        console.log(`Inserted ${defaultTasks.length} tasks`);
        
        console.log('Task seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding tasks:', error);
        process.exit(1);
    }
}

// Run if this file is executed directly
if (require.main === module) {
    seedTasks();
}

module.exports = seedTasks;
