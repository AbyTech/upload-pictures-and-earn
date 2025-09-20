# MongoDB Atlas Setup (Cloud Database)

## Why Use Atlas?
- No local installation needed
- Always running
- Free tier available
- Professional setup

## Quick Setup Steps:

### 1. Create Account
- Go to: https://cloud.mongodb.com/
- Click "Try Free"
- Sign up with email

### 2. Create Cluster
- Choose "Shared" (Free)
- Select any cloud provider/region
- Name your cluster: "InvestEarn"
- Click "Create Cluster" (takes 2-3 minutes)

### 3. Setup Access
- **Database Access**: 
  - Click "Database Access" in sidebar
  - Click "Add New Database User"
  - Choose "Password"
  - Username: `admin`
  - Password: `investearn123` (or create your own)
  - Database User Privileges: "Atlas Admin"
  - Click "Add User"

- **Network Access**:
  - Click "Network Access" in sidebar  
  - Click "Add IP Address"
  - Choose "Allow Access from Anywhere" (0.0.0.0/0)
  - Click "Confirm"

### 4. Get Connection String
- Go back to "Clusters"
- Click "Connect" on your cluster
- Choose "Connect your application"
- Copy the connection string (looks like):
  ```
  mongodb+srv://admin:<password>@investearn.xxxxx.mongodb.net/?retryWrites=true&w=majority
  ```

### 5. Update Your App
- Replace `<password>` with your actual password
- Update your `.env` file:
  ```
  MONGODB_URI=mongodb+srv://admin:investearn123@investearn.xxxxx.mongodb.net/investment-platform?retryWrites=true&w=majority
  ```

### 6. Test Connection
```bash
npm run seed
npm start
```

## Benefits:
✅ No local MongoDB installation needed
✅ Always available
✅ Automatic backups
✅ Professional database hosting
✅ Free for development use
