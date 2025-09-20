// Global variables
let currentUser = null;
let authToken = null;

// API Base URL
const API_BASE = '/api';

// DOM Elements
const loadingOverlay = document.getElementById('loading');
const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

// Utility Functions
const showToast = (message, type = 'success') => {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
};

const showLoading = () => {
    loadingOverlay.style.display = 'flex';
};

const hideLoading = () => {
    loadingOverlay.style.display = 'none';
};

const formatCurrency = (amount) => {
    return `₦${amount.toLocaleString()}`;
};

const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// API Functions
const apiRequest = async (endpoint, options = {}) => {
    const url = `${API_BASE}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(authToken && { Authorization: `Bearer ${authToken}` })
        },
        ...options
    };

    if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
        config.body = JSON.stringify(config.body);
    }

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong');
        }

        return data;
    } catch (error) {
        throw error;
    }
};

// Authentication Functions
const login = async (email, password) => {
    const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password }
    });
    
    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    return data;
};

const register = async (fullName, email, password, referralCode = '') => {
    const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: { fullName, email, password, referralCode }
    });
    
    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    return data;
};

const logout = () => {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    showAuthSection();
};

const getCurrentUser = async () => {
    const data = await apiRequest('/auth/me');
    currentUser = data.user;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    return data.user;
};

// UI Functions
const showAuthSection = () => {
    authSection.style.display = 'flex';
    dashboardSection.style.display = 'none';
};

const showDashboardSection = () => {
    authSection.style.display = 'none';
    dashboardSection.style.display = 'flex';
    updateUserInfo();
    loadDashboardData();
};

const updateUserInfo = () => {
    if (!currentUser) return;
    
    document.getElementById('userName').textContent = currentUser.fullName;
    document.getElementById('userEmail').textContent = currentUser.email;
    document.getElementById('currentBalance').textContent = formatCurrency(currentUser.balance || 0);
    document.getElementById('dashboardBalance').textContent = formatCurrency(currentUser.balance || 0);
    document.getElementById('totalUploads').textContent = currentUser.totalUploads || 0;
    document.getElementById('totalReferrals').textContent = currentUser.totalReferrals || 0;
    document.getElementById('totalEarnings').textContent = formatCurrency(currentUser.balance || 0);
    
    // Update task stats
    document.getElementById('totalTasksCompletedStat').textContent = currentUser.totalTasksCompleted || 0;
    document.getElementById('currentStreak').textContent = currentUser.currentStreak || 0;
    document.getElementById('streakDays').textContent = currentUser.currentStreak || 0;
    document.getElementById('longestStreak').textContent = (currentUser.longestStreak || 0) + ' days';
    document.getElementById('tasksCompletedProfile').textContent = currentUser.totalTasksCompleted || 0;
    
    // Update profile completion
    const profilePercentage = currentUser.profileCompletion || 20;
    document.getElementById('profilePercentage').textContent = profilePercentage;
    document.getElementById('profileProgress').style.width = profilePercentage + '%';
    
    // Update avatars
    const avatarUrl = currentUser.profilePicture || '/uploads/default-avatar.png';
    document.getElementById('userAvatar').src = avatarUrl;
    document.getElementById('profileAvatar').src = avatarUrl;
    
    // Update referral code
    document.getElementById('referralCodeDisplay').value = currentUser.referralCode || '';
    document.getElementById('referralLinkDisplay').value = 
        `${window.location.origin}?ref=${currentUser.referralCode}`;
    
    // Update profile form
    document.getElementById('profileName').value = currentUser.fullName || '';
    document.getElementById('profileEmail').value = currentUser.email || '';
    
    // Update social links if available
    if (currentUser.socialLinks) {
        document.getElementById('facebookLink').value = currentUser.socialLinks.facebook || '';
        document.getElementById('twitterLink').value = currentUser.socialLinks.twitter || '';
        document.getElementById('instagramLink').value = currentUser.socialLinks.instagram || '';
        document.getElementById('linkedinLink').value = currentUser.socialLinks.linkedin || '';
    }
    
    // Update preferences
    if (currentUser.preferences) {
        document.getElementById('notifications').checked = currentUser.preferences.notifications !== false;
        document.getElementById('newsletter').checked = currentUser.preferences.newsletter === true;
    }
    
    // Update member since date
    if (currentUser.createdAt) {
        const memberSince = new Date(currentUser.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short'
        });
        document.getElementById('memberSince').textContent = memberSince;
    }
    
    // Update bank details if available
    if (currentUser.bankDetails) {
        document.getElementById('accountNumber').value = currentUser.bankDetails.accountNumber || '';
        document.getElementById('bankName').value = currentUser.bankDetails.bankName || '';
        document.getElementById('accountName').value = currentUser.bankDetails.accountName || '';
    }
};

const loadDashboardData = async () => {
    try {
        // Load user stats
        const stats = await apiRequest('/user/stats');
        
        // Load withdrawal history
        loadWithdrawalHistory();
        
        // Create earnings chart
        createEarningsChart();
        
        // Load recent activity
        loadRecentActivity();
        
        // Load available tasks (for task page)
        loadAvailableTasks();
        
    } catch (error) {
        showToast(error.message, 'error');
    }
};

const createEarningsChart = () => {
    const ctx = document.getElementById('earningsChart');
    if (!ctx) return;
    
    // Sample data - in real app, this would come from API
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Earnings (₦)',
                data: [0, 150, 300, 450, 600, currentUser.balance || 0],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₦' + value;
                        }
                    }
                }
            }
        }
    });
};

const loadRecentActivity = () => {
    const activityContainer = document.getElementById('recentActivity');
    
    // Sample activity data - in real app, this would come from API
    const activities = [
        {
            type: 'upload',
            title: 'Picture uploaded',
            description: 'Earned ₦50 from picture upload',
            amount: '+₦50',
            time: new Date()
        },
        {
            type: 'referral',
            title: 'New referral',
            description: 'Friend joined using your code',
            amount: '+₦100',
            time: new Date(Date.now() - 86400000)
        }
    ];
    
    activityContainer.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon ${activity.type}">
                <i class="fas fa-${activity.type === 'upload' ? 'image' : 'users'}"></i>
            </div>
            <div class="activity-info">
                <h4>${activity.title}</h4>
                <p>${activity.description}</p>
            </div>
            <div class="activity-amount">${activity.amount}</div>
        </div>
    `).join('');
};

const loadWithdrawalHistory = async () => {
    try {
        const data = await apiRequest('/withdrawal/history');
        const historyContainer = document.getElementById('withdrawalHistory');
        
        if (data.withdrawals && data.withdrawals.length > 0) {
            historyContainer.innerHTML = data.withdrawals.map(withdrawal => `
                <div class="history-item ${withdrawal.status.toLowerCase()}">
                    <div class="history-info">
                        <h4>${formatCurrency(withdrawal.amount)}</h4>
                        <p>${formatDate(withdrawal.createdAt)}</p>
                    </div>
                    <div class="history-status ${withdrawal.status.toLowerCase()}">
                        ${withdrawal.status}
                    </div>
                </div>
            `).join('');
        } else {
            historyContainer.innerHTML = '<p>No withdrawal history yet.</p>';
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
};

// Navigation Functions
const showPage = (pageId) => {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show selected page
    document.getElementById(`${pageId}-page`).classList.add('active');
    
    // Update sidebar active state
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-page="${pageId}"]`).classList.add('active');
};

// File Upload Functions
const handleFileUpload = async (file, isProfile = false) => {
    const formData = new FormData();
    const fieldName = isProfile ? 'profilePicture' : 'picture';
    const endpoint = isProfile ? '/upload/profile-picture' : '/upload/picture';
    
    formData.append(fieldName, file);
    
    try {
        showLoading();
        const response = await fetch(`${API_BASE}${endpoint}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            body: formData
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Upload failed');
        }
        
        showToast(data.message);
        
        // Update user data
        await getCurrentUser();
        updateUserInfo();
        
        return data;
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    } finally {
        hideLoading();
    }
};

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    hideLoading();
    
    // Check if user is already logged in
    const savedToken = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('currentUser');
    
    if (savedToken && savedUser) {
        authToken = savedToken;
        currentUser = JSON.parse(savedUser);
        showDashboardSection();
    } else {
        showAuthSection();
    }
    
    // Check for referral code in URL
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    if (refCode) {
        document.getElementById('referralCode').value = refCode;
        // Switch to register form
        loginForm.classList.remove('active');
        registerForm.classList.add('active');
    }
    
    // Auth form toggles
    document.getElementById('showRegister').addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.remove('active');
        registerForm.classList.add('active');
    });
    
    document.getElementById('showLogin').addEventListener('click', (e) => {
        e.preventDefault();
        registerForm.classList.remove('active');
        loginForm.classList.add('active');
    });
    
    // Login form
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        try {
            showLoading();
            await login(email, password);
            showToast('Login successful!');
            showDashboardSection();
        } catch (error) {
            showToast(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
    
    // Register form
    document.getElementById('registerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const referralCode = document.getElementById('referralCode').value;
        
        try {
            showLoading();
            await register(fullName, email, password, referralCode);
            showToast('Registration successful!');
            showDashboardSection();
        } catch (error) {
            showToast(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
    
    // Sidebar navigation
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        if (link.dataset.page) {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                showPage(link.dataset.page);
            });
        }
    });
    
    // Logout
    document.getElementById('logout').addEventListener('click', (e) => {
        e.preventDefault();
        logout();
        showToast('Logged out successfully');
    });
    
    // Upload area drag and drop
    const uploadArea = document.getElementById('uploadArea');
    const pictureUpload = document.getElementById('pictureUpload');
    
    uploadArea.addEventListener('click', () => {
        pictureUpload.click();
    });
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileUpload(files[0]);
        }
    });
    
    pictureUpload.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileUpload(e.target.files[0]);
        }
    });
    
    // Profile picture upload
    document.getElementById('profilePictureUpload').addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileUpload(e.target.files[0], true);
        }
    });
    
    // Copy referral code
    document.getElementById('copyReferralCode').addEventListener('click', () => {
        const input = document.getElementById('referralCodeDisplay');
        input.select();
        document.execCommand('copy');
        showToast('Referral code copied!');
    });
    
    // Copy referral link
    document.getElementById('copyReferralLink').addEventListener('click', () => {
        const input = document.getElementById('referralLinkDisplay');
        input.select();
        document.execCommand('copy');
        showToast('Referral link copied!');
    });
    
    // Social sharing
    document.getElementById('shareWhatsapp').addEventListener('click', () => {
        const text = encodeURIComponent(`Join InvestEarn and start earning money! Use my referral code: ${currentUser.referralCode}`);
        const url = encodeURIComponent(`${window.location.origin}?ref=${currentUser.referralCode}`);
        window.open(`https://wa.me/?text=${text} ${url}`, '_blank');
    });
    
    document.getElementById('shareTwitter').addEventListener('click', () => {
        const text = encodeURIComponent(`Join InvestEarn and start earning money! Use my referral code: ${currentUser.referralCode}`);
        const url = encodeURIComponent(`${window.location.origin}?ref=${currentUser.referralCode}`);
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
    });
    
    document.getElementById('shareFacebook').addEventListener('click', () => {
        const url = encodeURIComponent(`${window.location.origin}?ref=${currentUser.referralCode}`);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    });
    
    // Bank details form
    document.getElementById('bankDetailsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const accountNumber = document.getElementById('accountNumber').value;
        const bankName = document.getElementById('bankName').value;
        const accountName = document.getElementById('accountName').value;
        
        try {
            showLoading();
            await apiRequest('/user/bank-details', {
                method: 'PUT',
                body: { accountNumber, bankName, accountName }
            });
            
            showToast('Bank details updated successfully!');
            await getCurrentUser();
            updateUserInfo();
        } catch (error) {
            showToast(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
    
    // Withdrawal form
    document.getElementById('withdrawForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const amount = parseInt(document.getElementById('withdrawAmount').value);
        
        try {
            showLoading();
            const data = await apiRequest('/withdrawal/request', {
                method: 'POST',
                body: { amount }
            });
            
            showToast('Withdrawal request submitted successfully!');
            
            // Show admin account details in modal
            const modal = document.getElementById('modal');
            const modalContent = document.getElementById('modalContent');
            
            modalContent.innerHTML = `
                <h2>Payment Required</h2>
                <p>Your withdrawal request has been submitted. To complete the process, please make a payment to:</p>
                <div style="background: #f3f4f6; padding: 1rem; border-radius: 0.5rem; margin: 1rem 0;">
                    <p><strong>Account Number:</strong> ${data.adminAccount.accountNumber}</p>
                    <p><strong>Bank Name:</strong> ${data.adminAccount.bankName}</p>
                    <p><strong>Account Name:</strong> ${data.adminAccount.accountName}</p>
                    <p><strong>Amount:</strong> ₦100 (Processing Fee)</p>
                </div>
                <p><small>Once payment is confirmed, your withdrawal will be processed within 24 hours.</small></p>
            `;
            
            modal.style.display = 'block';
            
            // Refresh user data and withdrawal history
            await getCurrentUser();
            updateUserInfo();
            loadWithdrawalHistory();
            
            // Reset form
            e.target.reset();
            
        } catch (error) {
            showToast(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
    
    // Profile form
    document.getElementById('profileForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById('profileName').value;
        const email = document.getElementById('profileEmail').value;
        
        try {
            showLoading();
            await apiRequest('/user/profile', {
                method: 'PUT',
                body: { fullName, email }
            });
            
            showToast('Profile updated successfully!');
            await getCurrentUser();
            updateUserInfo();
        } catch (error) {
            showToast(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
    
    // Daily bonus claim
    document.getElementById('claimDailyBonus').addEventListener('click', async () => {
        try {
            showLoading();
            const data = await apiRequest('/tasks/daily-login', { method: 'POST' });
            showToast(data.message);
            
            await getCurrentUser();
            updateUserInfo();
            loadAvailableTasks();
        } catch (error) {
            showToast(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
    
    // Social links form
    document.getElementById('socialLinksForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const socialLinks = {
            facebook: document.getElementById('facebookLink').value,
            twitter: document.getElementById('twitterLink').value,
            instagram: document.getElementById('instagramLink').value,
            linkedin: document.getElementById('linkedinLink').value
        };
        
        try {
            showLoading();
            await apiRequest('/user/social-links', {
                method: 'PUT',
                body: { socialLinks }
            });
            
            showToast('Social links updated successfully!');
            await getCurrentUser();
            updateUserInfo();
        } catch (error) {
            showToast(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
    
    // Preferences form
    document.getElementById('preferencesForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const preferences = {
            notifications: document.getElementById('notifications').checked,
            newsletter: document.getElementById('newsletter').checked
        };
        
        try {
            showLoading();
            await apiRequest('/user/preferences', {
                method: 'PUT',
                body: { preferences }
            });
            
            showToast('Preferences updated successfully!');
            await getCurrentUser();
            updateUserInfo();
        } catch (error) {
            showToast(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
    
    // Task category filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterTasks(btn.dataset.category);
        });
    });
    
    // Modal close
    document.querySelector('.close').addEventListener('click', () => {
        document.getElementById('modal').style.display = 'none';
    });
    
    document.getElementById('taskModalClose').addEventListener('click', () => {
        document.getElementById('taskModal').style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('modal');
        const taskModal = document.getElementById('taskModal');
        if (e.target === modal) {
            modal.style.display = 'none';
        }
        if (e.target === taskModal) {
            taskModal.style.display = 'none';
        }
    });

    // Hamburger menu for mobile sidebar
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const sidebar = document.querySelector('.sidebar');
    if (hamburgerBtn && sidebar) {
        hamburgerBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && sidebar && sidebar.classList.contains('open')) {
            if (!sidebar.contains(e.target) && e.target !== hamburgerBtn) {
                sidebar.classList.remove('open');
            }
        }
    });
});

// Task Management Functions that takes care of the task page
let availableTasks = [];

const loadAvailableTasks = async () => {
    try {
        const data = await apiRequest('/tasks/available');
        availableTasks = data.tasks || [];
        displayTasks(availableTasks);
        loadTaskHistory();
    } catch (error) {
        console.error('Error loading tasks:', error);
    }
};

const displayTasks = (tasks) => {
    const tasksGrid = document.getElementById('tasksGrid');
    
    if (tasks.length === 0) {
        tasksGrid.innerHTML = '<p>No tasks available at the moment.</p>';
        return;
    }
    
    tasksGrid.innerHTML = tasks.map(task => createTaskCard(task)).join('');
    
    // Add event listeners to task buttons
    tasks.forEach(task => {
        const button = document.getElementById(`task-btn-${task._id}`);
        if (button && !task.isCompleted) {
            button.addEventListener('click', () => handleTaskClick(task));
        }
    });
};

const createTaskCard = (task) => {
    const difficultyDots = ['easy', 'medium', 'hard'].map(level => 
        `<div class="difficulty-dot ${task.difficulty === level || 
          (task.difficulty === 'medium' && level === 'easy') ||
          (task.difficulty === 'hard' && (level === 'easy' || level === 'medium')) ? 'active' : ''}"></div>`
    ).join('');
    
    return `
        <div class="task-card ${task.category} ${task.isCompleted ? 'completed' : ''}">
            <div class="task-header">
                <div class="task-info">
                    <h4><i class="${task.icon}"></i> ${task.title}</h4>
                    <p>${task.description}</p>
                </div>
                <div class="task-reward">₦${task.reward}</div>
            </div>
            <div class="task-footer">
                <div class="task-difficulty">
                    <span>${task.difficulty}</span>
                    <div class="difficulty-dots">${difficultyDots}</div>
                </div>
                <button 
                    id="task-btn-${task._id}" 
                    class="task-btn ${task.isCompleted ? 'completed' : 'complete'}"
                    ${task.isCompleted ? 'disabled' : ''}
                >
                    ${task.isCompleted ? 'Completed' : 'Complete'}
                </button>
            </div>
        </div>
    `;
};

const filterTasks = (category) => {
    if (category === 'all') {
        displayTasks(availableTasks);
    } else {
        const filteredTasks = availableTasks.filter(task => task.category === category);
        displayTasks(filteredTasks);
    }
};

const handleTaskClick = async (task) => {
    // Handle different task types
    switch (task.category) {
        case 'survey':
        case 'quiz':
            showSurveyModal(task);
            break;
        case 'watch':
            showWatchModal(task);
            break;
        case 'social':
            showSocialTaskModal(task);
            break;
        default:
            completeTask(task._id, {});
    }
};

const showSurveyModal = (task) => {
    const questions = [
        "How satisfied are you with the platform?",
        "Would you recommend InvestEarn to friends?",
        "What feature would you like to see added?",
        "How easy is it to earn money here?",
        "Rate your overall experience (1-5)"
    ];
    
    const modalContent = `
        <h2>${task.title}</h2>
        <p>${task.description}</p>
        <form id="surveyForm">
            ${questions.map((q, i) => `
                <div class="input-group">
                    <label>${q}</label>
                    <input type="text" name="answer${i}" required>
                </div>
            `).join('')}
            <button type="submit" class="btn btn-primary">
                Submit Survey (Earn ₦${task.reward})
            </button>
        </form>
    `;
    
    document.getElementById('taskModalContent').innerHTML = modalContent;
    document.getElementById('taskModal').style.display = 'block';
    
    document.getElementById('surveyForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const answers = [];
        for (let [key, value] of formData.entries()) {
            answers.push(value);
        }
        
        await completeTask(task._id, { answers });
        document.getElementById('taskModal').style.display = 'none';
    });
};


const showWatchModal = (task) => {
    const watchTime = task.requirements?.watchTime || 30;
    
    const modalContent = `
        <h2>${task.title}</h2>
        <p>${task.description}</p>
        <div class="watch-container">
            <div class="video-placeholder">
                <i class="fas fa-play-circle"></i>
                <h3>Video Content</h3>
                <p>Watch time required: ${watchTime} seconds</p>
            </div>
            <div class="watch-timer">
                <div class="timer-display">
                    <span id="watchTimer">0</span> / ${watchTime} seconds
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" id="watchProgress"></div>
                </div>
            </div>
            <button id="startWatch" class="btn btn-primary">Start Watching</button>
            <button id="completeWatch" class="btn btn-success" style="display: none;">
                Complete Task (Earn ₦${task.reward})
            </button>
        </div>
    `;
    
    document.getElementById('taskModalContent').innerHTML = modalContent;
    document.getElementById('taskModal').style.display = 'block';
    
    let watchedTime = 0;
    let watchInterval;
    
    document.getElementById('startWatch').addEventListener('click', () => {
        watchInterval = setInterval(() => {
            watchedTime++;
            document.getElementById('watchTimer').textContent = watchedTime;
            const progress = (watchedTime / watchTime) * 100;
            document.getElementById('watchProgress').style.width = progress + '%';
            
            if (watchedTime >= watchTime) {
                clearInterval(watchInterval);
                document.getElementById('completeWatch').style.display = 'block';
                document.getElementById('startWatch').style.display = 'none';
            }
        }, 1000);
        
        document.getElementById('startWatch').disabled = true;
    });
    
    document.getElementById('completeWatch').addEventListener('click', async () => {
        await completeTask(task._id, { watchTime: watchedTime });
        document.getElementById('taskModal').style.display = 'none';
    });
};

const showSocialTaskModal = (task) => {
    const modalContent = `
        <h2>${task.title}</h2>
        <p>${task.description}</p>
        <div class="social-task-content">
            <div class="social-instructions">
                <p><strong>Instructions:</strong></p>
                <ol>
                    <li>Click the button below to visit the social media page</li>
                    <li>Complete the required action (follow, like, share)</li>
                    <li>Come back and confirm completion</li>
                </ol>
            </div>
            <div class="social-actions">
                <a href="${getSocialLink(task)}" target="_blank" class="btn btn-secondary">
                    <i class="fab fa-${task.requirements?.platform || 'social'}"></i>
                    Visit ${task.requirements?.platform || 'Social'} Page
                </a>
                <button id="confirmSocial" class="btn btn-primary">
                    I've Completed This (Earn ₦${task.reward})
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('taskModalContent').innerHTML = modalContent;
    document.getElementById('taskModal').style.display = 'block';
    
    document.getElementById('confirmSocial').addEventListener('click', async () => {
        await completeTask(task._id, { verified: true });
        document.getElementById('taskModal').style.display = 'none';
    });
};

// For sosial links
const getSocialLink = (task) => {
    const platform = task.requirements?.platform;
    const links = {
        facebook: 'https://facebook.com/investearnplatform',
        twitter: 'https://twitter.com/investearn',
        whatsapp: `whatsapp://send?text=Check out InvestEarn! ${window.location.origin}?ref=${currentUser?.referralCode}`,
        default: window.location.origin
    };
    
    return links[platform] || links.default;
};

const completeTask = async (taskId, completionData) => {
    try {
        showLoading();
        const data = await apiRequest(`/tasks/${taskId}/complete`, {
            method: 'POST',
            body: { completionData }
        });
        
        showToast(data.message);
        await getCurrentUser();
        updateUserInfo();
        loadAvailableTasks();
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
};

const loadTaskHistory = async () => {
    try {
        const data = await apiRequest('/tasks/history');
        const taskHistory = document.getElementById('taskHistory');
        
        if (data.tasks && data.tasks.length > 0) {
            taskHistory.innerHTML = data.tasks.map(userTask => `
                <div class="history-item completed">
                    <div class="history-info">
                        <h4>${userTask.taskId.title}</h4>
                        <p>Completed on ${formatDate(userTask.completedAt)}</p>
                    </div>
                    <div class="history-reward">+₦${userTask.reward}</div>
                </div>
            `).join('');
        } else {
            taskHistory.innerHTML = '<p>No completed tasks yet. Start earning by completing tasks above!</p>';
        }
    } catch (error) {
        console.error('Error loading task history:', error);
    }
};

// Service Worker Registration (for PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}