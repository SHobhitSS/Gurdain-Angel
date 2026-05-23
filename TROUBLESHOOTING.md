# Troubleshooting Guide

## Login "Network Error" Issues

### 1. Check if Server is Running

Make sure your Next.js development server is running:
```bash
npm run dev
```

You should see:
```
✓ Ready in Xms
○ Local: http://localhost:3000
```

### 2. Check MongoDB Connection

**Verify MongoDB URI in `.env.local`:**
```env
MONGODB_URI=mongodb://localhost:27017/childsafety
# OR for MongoDB Atlas:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/childsafety
```

**Test MongoDB Connection:**
- If using local MongoDB: Make sure MongoDB service is running
- If using MongoDB Atlas: Check your connection string and network access

**Common MongoDB Issues:**
- MongoDB not running locally: `brew services start mongodb-community` (macOS)
- Wrong connection string format
- Network access not allowed (Atlas)
- Wrong credentials

### 3. Check Browser Console

Open browser DevTools (F12) and check:
- **Console tab**: Look for error messages
- **Network tab**: Check if `/api/auth/login` request is being made
  - Status should be 200 (success) or 401/400 (client error)
  - If status is "failed" or "CORS error", check server logs

### 4. Check Server Logs

Look at your terminal where `npm run dev` is running:
- Look for error messages
- Check for MongoDB connection errors
- Look for API route errors

### 5. Common Fixes

**Fix 1: Restart Development Server**
```bash
# Stop server (Ctrl+C)
# Then restart
npm run dev
```

**Fix 2: Clear Browser Cache**
- Clear browser cache and cookies
- Try incognito/private mode

**Fix 3: Check Environment Variables**
```bash
# Make sure .env.local exists
cat .env.local

# Should contain:
# MONGODB_URI=...
# JWT_SECRET=...
```

**Fix 4: Verify API Route**
Test the API directly:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### 6. Database Connection Errors

**Error: "Database connection failed"**
- Check MongoDB is running: `mongosh` or `mongo`
- Verify connection string format
- Check network/firewall settings

**Error: "MONGODB_URI environment variable"**
- Create `.env.local` file in project root
- Add `MONGODB_URI=your_connection_string`

### 7. CORS Errors

If you see CORS errors:
- Make sure you're accessing `http://localhost:3000` (not a different port)
- Check Next.js config for CORS settings
- Verify API routes are in `/app/api/` directory

### 8. Still Not Working?

1. **Check all dependencies installed:**
   ```bash
   npm install
   ```

2. **Verify Node.js version:**
   ```bash
   node --version  # Should be 18+
   ```

3. **Check for port conflicts:**
   ```bash
   lsof -i :3000  # Check if port 3000 is in use
   ```

4. **Try different port:**
   ```bash
   PORT=3001 npm run dev
   ```

## Getting More Detailed Errors

The updated code now provides more specific error messages:
- Database connection errors
- Authentication errors
- Network errors with helpful messages

Check both:
1. Browser console (F12)
2. Server terminal logs

## Still Need Help?

1. Check server terminal for detailed error messages
2. Check browser console (F12) for client-side errors
3. Verify all environment variables are set correctly
4. Make sure MongoDB is accessible









