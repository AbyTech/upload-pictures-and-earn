const mongoose = require('mongoose');

const userTaskSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    taskId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'completed', 'verified'],
        default: 'pending'
    },
    completionData: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    reward: {
        type: Number,
        required: true
    },
    completedAt: {
        type: Date
    },
    verifiedAt: {
        type: Date
    },
    completionCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Index for efficient queries
userTaskSchema.index({ userId: 1, taskId: 1 });
userTaskSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('UserTask', userTaskSchema);
