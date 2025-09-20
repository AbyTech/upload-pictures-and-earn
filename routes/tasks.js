const express = require('express');
const Task = require('../models/Task');
const UserTask = require('../models/UserTask');
const DailyLogin = require('../models/DailyLogin');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all available tasks for user
router.get('/available', auth, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        // Get all active tasks
        const allTasks = await Task.find({ isActive: true }).sort({ reward: -1 });
        
        // Get user's completed tasks
        const userTasks = await UserTask.find({ 
            userId: req.user._id,
            status: { $in: ['completed', 'verified'] }
        });
        
        const completedTaskIds = userTasks.map(ut => ut.taskId.toString());
        
        // Filter tasks based on completion and reset periods
        const availableTasks = [];
        
        for (const task of allTasks) {
            let canComplete = true;
            const userTask = userTasks.find(ut => ut.taskId.toString() === task._id.toString());
            
            if (userTask) {
                // Check if task can be repeated
                if (task.resetPeriod === 'none' && userTask.completionCount >= task.maxCompletions) {
                    canComplete = false;
                } else if (task.resetPeriod === 'daily') {
                    const lastCompleted = new Date(userTask.completedAt).toISOString().split('T')[0];
                    if (lastCompleted === today) {
                        canComplete = false;
                    }
                }
            }
            
            if (canComplete) {
                availableTasks.push({
                    ...task.toObject(),
                    isCompleted: userTask ? userTask.status === 'completed' || userTask.status === 'verified' : false,
                    completionCount: userTask ? userTask.completionCount : 0
                });
            }
        }
        
        res.json({ tasks: availableTasks });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get user's task history
router.get('/history', auth, async (req, res) => {
    try {
        const userTasks = await UserTask.find({ userId: req.user._id })
            .populate('taskId')
            .sort({ completedAt: -1 })
            .limit(50);
        
        res.json({ tasks: userTasks });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Start/Complete a task
router.post('/:taskId/complete', auth, async (req, res) => {
    try {
        const { taskId } = req.params;
        const { completionData } = req.body;
        
        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        
        // Check if user can complete this task
        const existingUserTask = await UserTask.findOne({
            userId: req.user._id,
            taskId: taskId
        });
        
        const today = new Date().toISOString().split('T')[0];
        
        if (existingUserTask) {
            if (task.resetPeriod === 'none' && existingUserTask.completionCount >= task.maxCompletions) {
                return res.status(400).json({ error: 'Task already completed' });
            }
            
            if (task.resetPeriod === 'daily') {
                const lastCompleted = new Date(existingUserTask.completedAt).toISOString().split('T')[0];
                if (lastCompleted === today) {
                    return res.status(400).json({ error: 'Task already completed today' });
                }
            }
        }
        
        // Process different task types
        let taskCompleted = false;
        let reward = task.reward;
        
        switch (task.category) {
            case 'daily':
                taskCompleted = await processDailyTask(req.user._id, task, completionData);
                break;
            case 'profile':
                taskCompleted = await processProfileTask(req.user._id, task, completionData);
                break;
            case 'social':
                taskCompleted = await processSocialTask(req.user._id, task, completionData);
                break;
            case 'survey':
            case 'quiz':
                taskCompleted = await processSurveyTask(req.user._id, task, completionData);
                break;
            case 'watch':
                taskCompleted = await processWatchTask(req.user._id, task, completionData);
                break;
            default:
                taskCompleted = true; // Generic task completion
        }
        
        if (!taskCompleted) {
            return res.status(400).json({ error: 'Task completion requirements not met' });
        }
        
        // Create or update user task record
        let userTask;
        if (existingUserTask) {
            userTask = await UserTask.findByIdAndUpdate(existingUserTask._id, {
                status: 'completed',
                completionData,
                reward,
                completedAt: new Date(),
                $inc: { completionCount: 1 }
            }, { new: true });
        } else {
            userTask = new UserTask({
                userId: req.user._id,
                taskId,
                status: 'completed',
                completionData,
                reward,
                completedAt: new Date(),
                completionCount: 1
            });
            await userTask.save();
        }
        
        // Update user balance and stats
        await User.findByIdAndUpdate(req.user._id, {
            $inc: { 
                balance: reward,
                totalTasksCompleted: 1
            }
        });
        
        // Update user object for response
        const updatedUser = await User.findById(req.user._id);
        
        res.json({
            message: `Task completed! ₦${reward} added to your balance.`,
            task: userTask,
            balance: updatedUser.balance,
            reward
        });
        
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Daily login bonus
router.post('/daily-login', auth, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        
        // Check if user already got bonus today
        const todayLogin = await DailyLogin.findOne({
            userId: req.user._id,
            date: today
        });
        
        if (todayLogin) {
            return res.status(400).json({ error: 'Daily bonus already claimed today' });
        }
        
        // Check yesterday's login for streak calculation
        const yesterdayLogin = await DailyLogin.findOne({
            userId: req.user._id,
            date: yesterday
        });
        
        let streakCount = 1;
        let bonusAmount = 25; // Base daily bonus
        
        if (yesterdayLogin) {
            streakCount = yesterdayLogin.streakCount + 1;
            // Increase bonus based on streak (max 100)
            bonusAmount = Math.min(25 + (streakCount - 1) * 5, 100);
        }
        
        // Create today's login record
        const dailyLogin = new DailyLogin({
            userId: req.user._id,
            date: today,
            bonusEarned: bonusAmount,
            streakCount
        });
        await dailyLogin.save();
        
        // Update user balance and streak
        const updatedUser = await User.findByIdAndUpdate(req.user._id, {
            $inc: { balance: bonusAmount },
            lastLoginDate: today,
            currentStreak: streakCount,
            longestStreak: streakCount
        }, { new: true });
        
        res.json({
            message: `Daily login bonus: ₦${bonusAmount}! Streak: ${streakCount} days`,
            bonus: bonusAmount,
            streak: streakCount,
            balance: updatedUser.balance
        });
        
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Helper functions for different task types
async function processDailyTask(userId, task, completionData) {
    return true; // Daily tasks are automatically completed
}

async function processProfileTask(userId, task, completionData) {
    const user = await User.findById(userId);
    
    switch (task.title) {
        case 'Complete Profile':
            // Check if all required profile fields are filled
            const requiredFields = ['fullName', 'email', 'profilePicture'];
            const optionalFields = ['socialLinks.facebook', 'socialLinks.twitter', 'bankDetails.accountNumber'];
            
            let completionPercentage = 20; // Base for signup
            
            requiredFields.forEach(field => {
                if (user[field]) completionPercentage += 20;
            });
            
            optionalFields.forEach(field => {
                const value = field.split('.').reduce((obj, key) => obj?.[key], user);
                if (value) completionPercentage += 10;
            });
            
            // Update user profile completion
            await User.findByIdAndUpdate(userId, { profileCompletion: completionPercentage });
            
            return completionPercentage >= 80;
            
        case 'Add Profile Picture':
            return user.profilePicture !== null;
            
        case 'Add Bank Details':
            return user.bankDetails && user.bankDetails.accountNumber;
            
        default:
            return true;
    }
}

async function processSocialTask(userId, task, completionData) {
    // In real implementation, verify social media actions via APIs
    return completionData && completionData.verified === true;
}

async function processSurveyTask(userId, task, completionData) {
    // Verify survey/quiz answers
    if (!completionData || !completionData.answers) {
        return false;
    }
    
    // Simple validation - in real app, check against correct answers
    return Array.isArray(completionData.answers) && completionData.answers.length >= 3;
}

async function processWatchTask(userId, task, completionData) {
    // Verify watch time (in seconds)
    const requiredWatchTime = task.requirements?.watchTime || 30;
    return completionData?.watchTime >= requiredWatchTime;
}

module.exports = router;
