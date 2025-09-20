# InvestEarn - Modern Investment Platform

A modern, user-friendly investment platform that allows users to earn money by uploading pictures and referring friends.

## Features

### 🔐 Authentication System
- Secure user registration and login
- JWT-based authentication
- Profile picture upload with earnings
- Account management

### 💰 Earnings System
- **₦50** earned for each picture uploaded
- **₦100** earned for each successful referral
- Real-time balance updates
- Comprehensive earnings tracking

### 📊 Dashboard
- Sleek, responsive dashboard
- Current balance display
- Upload and referral statistics
- Withdrawal history with status tracking
- Interactive charts and visualizations
- Recent activity feed

### 🏦 Withdrawal System
- Minimum withdrawal threshold: **₦5,000**
- Two-stage withdrawal process (Pending → Successful)
- Secure bank account details management
- Withdrawal history tracking
- Admin account payment verification

### 🔗 Referral Program
- Unique referral codes for each user
- Social media sharing integration (WhatsApp, Twitter, Facebook)
- Real-time referral tracking
- Automatic bonus distribution

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Multer** for file uploads
- **bcryptjs** for password hashing

### Frontend
- **HTML5** with semantic markup
- **CSS3** with modern gradients and animations
- **Vanilla JavaScript** with ES6+ features
- **Chart.js** for data visualization
- **Font Awesome** for icons

### Design
- Fully responsive design (mobile-first)
- Modern gradient color scheme
- Smooth animations and transitions
- Accessibility-compliant
- Professional UI with cards and shadows

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd investment-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Update the `.env` file with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/investment-platform
   JWT_SECRET=your-super-secret-jwt-key-here
   PORT=3000
   ADMIN_ACCOUNT_NUMBER=1234567890
   ADMIN_BANK_NAME=First Bank
   ADMIN_ACCOUNT_NAME=Investment Platform Admin
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system.

5. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

6. **Access the application**
   Open your browser and go to `http://localhost:3000`

## Usage

### For Users

1. **Registration**
   - Sign up with your full name, email, and password
   - Use a referral code if you have one to earn your referrer ₦100

2. **Earning Money**
   - Upload pictures to earn ₦50 each
   - Share your referral code to earn ₦100 per successful referral
   - Track your earnings in real-time

3. **Withdrawals**
   - Add your bank account details
   - Request withdrawals once you reach ₦5,000
   - Make the required payment to complete the process

### Referral System

Users can share their referral link in multiple ways:
- Direct link: `https://yoursite.com?ref=USERCODE`
- Social media sharing buttons
- Copy referral code for manual sharing

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### User Management
- `PUT /api/user/profile` - Update user profile
- `PUT /api/user/bank-details` - Update bank details
- `GET /api/user/stats` - Get user statistics

### File Upload
- `POST /api/upload/profile-picture` - Upload profile picture
- `POST /api/upload/picture` - Upload earning picture
- `GET /api/upload/my-uploads` - Get user uploads

### Withdrawals
- `POST /api/withdrawal/request` - Request withdrawal
- `GET /api/withdrawal/history` - Get withdrawal history
- `GET /api/withdrawal/:id` - Get specific withdrawal

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation and sanitization
- File type restrictions for uploads
- Secure file storage
- CORS configuration

## Mobile Responsive

The platform is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones
- All modern browsers

## Directory Structure

```
investment-platform/
├── models/                 # Database models
│   ├── User.js
│   ├── Upload.js
│   ├── Withdrawal.js
│   └── Referral.js
├── routes/                 # API routes
│   ├── auth.js
│   ├── user.js
│   ├── upload.js
│   └── withdrawal.js
├── middleware/             # Custom middleware
│   └── auth.js
├── public/                 # Frontend files
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── uploads/                # User uploaded files
├── server.js              # Main server file
├── package.json           # Dependencies
└── .env                   # Environment variables
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, please contact [your-email@example.com] or create an issue in the repository.

---

**InvestEarn** - Making money simple and fun! 🚀
