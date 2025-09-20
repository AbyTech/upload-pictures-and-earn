# MongoDB Setup Guide for Windows

## Quick Setup (Recommended)

### Method 1: MongoDB Community Server
1. **Download MongoDB**
   - Go to: https://www.mongodb.com/try/download/community
   - Select Windows x64
   - Download the `.msi` installer

2. **Install MongoDB**
   - Run the downloaded `.msi` file
   - Choose "Complete" installation
   - **Important**: Check "Install MongoDB as a Service" (this auto-starts MongoDB)
   - **Important**: Check "Install MongoDB Compass" (GUI tool)

3. **Verify Installation**
   - Open Command Prompt as Administrator
   - Run: `mongod --version`
   - Should show MongoDB version

4. **Start MongoDB Service**
   - Press `Win + R`, type `services.msc`
   - Find "MongoDB" service
   - Right-click → Start (if not already running)

### Method 2: MongoDB with Chocolatey (If you have Chocolatey)
```bash
# Install Chocolatey first if you don't have it
# Then run:
choco install mongodb

# Start MongoDB
net start MongoDB
```

## Verify MongoDB is Running

Open Command Prompt and run:
```bash
mongo --eval "db.stats()"
```

If you see database statistics, MongoDB is working!

## Alternative: Use MongoDB Atlas (Cloud Database)

If local installation is too complex:

1. Go to: https://cloud.mongodb.com/
2. Create a free account
3. Create a new cluster (free tier)
4. Get your connection string
5. Update the `.env` file with your Atlas connection string

Example Atlas connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/investment-platform
```

## Troubleshooting

### MongoDB Won't Start
- Check if port 27017 is in use: `netstat -an | find "27017"`
- Try running: `net start MongoDB`
- Restart your computer and try again

### Still Having Issues?
- Use MongoDB Compass to connect visually
- Check Windows Services for MongoDB
- Ensure no antivirus is blocking MongoDB

## Quick Test

Once MongoDB is running, test the application:
```bash
npm run seed
npm start
```

Then visit: http://localhost:3000
