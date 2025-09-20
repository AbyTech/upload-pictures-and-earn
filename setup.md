# Setup Instructions

## Quick Start

1. **Install Node.js**
   - Download and install Node.js from https://nodejs.org/
   - Make sure npm is included in the installation

2. **Install MongoDB**
   - Download MongoDB Community Server from https://www.mongodb.com/try/download/community
   - Install and start MongoDB service
   - Default connection: mongodb://localhost:27017

3. **Run the Application**
   - Double-click `start.bat` to automatically install dependencies and start the server
   - Or manually run:
     ```
     npm install
     npm run seed    # Load default tasks into database
     npm start
     ```

4. **Access the Application**
   - Open your web browser
   - Go to: http://localhost:3000
   - Create an account and start earning!

## Manual Installation

If the start.bat file doesn't work:

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Or start in production mode
npm start
```

## Environment Setup

The `.env` file is pre-configured with default settings:
- MongoDB URI: mongodb://localhost:27017/investment-platform
- Port: 3000
- Admin account details for withdrawals

You can modify these settings as needed.

## Troubleshooting

1. **MongoDB Connection Error**
   - Make sure MongoDB is installed and running
   - Check if the MongoDB service is started

2. **Port Already in Use**
   - Change the PORT in .env file to a different number (e.g., 3001)

3. **File Upload Issues**
   - Make sure the uploads/ directory has write permissions

4. **Dependencies Installation Failed**
   - Try running `npm cache clean --force`
   - Delete node_modules folder and run `npm install` again

## Features Overview

### For Users:
- ✅ Sign up and login securely
- ✅ Enhanced profile management with completion rewards
- ✅ Upload profile picture (earn ₦50)
- ✅ Upload pictures to earn money (₦50 each)
- ✅ **NEW**: Multiple earning tasks system
  - Daily login bonuses (₦25-100 based on streak)
  - Social media tasks (follow, share, like)
  - Survey and quiz tasks (₦40-80)
  - Watch video tasks (₦25-85)
  - Profile completion rewards (up to ₦200)
- ✅ Daily check-in streak system
- ✅ Refer friends with unique codes (earn ₦100 each)
- ✅ Real-time balance tracking
- ✅ Interactive task dashboard with filtering
- ✅ Withdraw funds (minimum ₦5,000)
- ✅ Bank account management
- ✅ Withdrawal history tracking

### For Administrators:
- ✅ User management through database
- ✅ Withdrawal request monitoring
- ✅ Payment verification system
- ✅ Earnings and referral tracking

## Default Admin Account Details

When users request withdrawals, they need to pay to:
- **Account Number:** 1234567890
- **Bank Name:** First Bank
- **Account Name:** Investment Platform Admin

*Update these details in the .env file before going live.*

---

**Need help?** Create an issue in the repository or contact support.
