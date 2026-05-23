# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Setup Script
```bash
npm run setup
```

This will:
- Create `.env.local` file
- Create necessary directories
- Guide you through configuration

### 3. Generate VAPID Keys
```bash
npm run generate-vapid
```

Or manually:
```bash
npx web-push generate-vapid-keys
```

### 4. Configure Environment Variables

Edit `.env.local` and update:
- `MONGODB_URI` - Your MongoDB connection string
- `JWT_SECRET` - A random secret string
- `VAPID_EMAIL` - Your email (e.g., `mailto:your@email.com`)

### 5. Start Development Server
```bash
npm run dev
```

### 6. Open Your Browser
Visit: http://localhost:3000

## 📋 MongoDB Setup Options

### Option A: Local MongoDB
1. Install MongoDB: https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. Use: `mongodb://localhost:27017/childsafety`

### Option B: MongoDB Atlas (Cloud - Free)
1. Sign up: https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env.local`

## ✅ Verify Installation

1. ✅ Server starts without errors
2. ✅ Can access http://localhost:3000
3. ✅ Registration page loads
4. ✅ Can create an account

## 🎯 Next Steps

- Register a new account
- Allow notification permissions
- Test the Parent and Angel portals
- Upload test images

## 🆘 Troubleshooting

### Port 3000 already in use?
```bash
# Use a different port
PORT=3001 npm run dev
```

### MongoDB connection error?
- Check if MongoDB is running (local)
- Verify connection string in `.env.local`
- Check network access (Atlas)

### Push notifications not working?
- Ensure VAPID keys are set
- Use HTTPS in production (localhost works for dev)
- Check browser console for errors

## 📚 More Information

See `SETUP.md` for detailed setup instructions.
See `PROJECT_SUMMARY.md` for feature overview.

