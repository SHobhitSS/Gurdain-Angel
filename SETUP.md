# Setup Instructions for Child Safety Platform

## Prerequisites

1. **Node.js** (v18 or higher)
2. **MongoDB** (local installation or MongoDB Atlas account)
3. **Git** (optional)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up MongoDB

**Option A: Local MongoDB**
- Install MongoDB locally
- Start MongoDB service
- Update `MONGODB_URI` in `.env.local` to: `mongodb://localhost:27017/childsafety`

**Option B: MongoDB Atlas (Cloud)**
- Create a free account at https://www.mongodb.com/cloud/atlas
- Create a cluster and get your connection string
- Update `MONGODB_URI` in `.env.local` with your connection string

### 3. Generate VAPID Keys for Push Notifications

```bash
npx web-push generate-vapid-keys
```

This will output something like:
```
Public Key: BKGx...
Private Key: ...
```

Copy these values to `.env.local`:
```
VAPID_PUBLIC_KEY=your-public-key-here
VAPID_PRIVATE_KEY=your-private-key-here
VAPID_EMAIL=mailto:your-email@example.com
```

Also add to `.env.local`:
```
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your-public-key-here
```

### 4. Configure Environment Variables

Create/update `.env.local` with:

```env
MONGODB_URI=mongodb://localhost:27017/childsafety
JWT_SECRET=your-secret-key-change-in-production
VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_PRIVATE_KEY=your-vapid-private-key
VAPID_EMAIL=mailto:your-email@example.com
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your-vapid-public-key
```

### 5. Create Required Directories

```bash
mkdir -p public/uploads
```

### 6. Run the Development Server

```bash
npm run dev
```

The application will be available at http://localhost:3000

## Features Overview

### 1. Registration & Notifications
- Users can register with email, password, name, and phone
- Browser notification permission is requested during registration
- Service worker handles push notifications

### 2. Dashboard
- Information about government child safety features
- Links to Parent and Angel portals
- Location tracking for geolocation-based alerts

### 3. Parent Portal
- Register missing children with:
  - Child's name, age, gender
  - Description
  - Photo (required)
  - Location (auto-detected or manual)
  - Alert radius (default 10km)
- Automatically sends notifications to users within the radius

### 4. Angel Portal
- Report found children with:
  - Photo (required, face must be visible)
  - Location (auto-detected)
  - Additional information
- AI automatically matches with missing child reports
- Parents are notified if match confidence ≥ 70%

### 5. Image Matching / Face Recognition
- Uses a dedicated Python service (`python-service/app.py`) powered by the **DeepFace** library (FaceNet model by default)
- Next.js API routes call this Python service via `lib/pythonFaceRecognition.js` to:
  - Extract face descriptors from uploaded images
  - Compare descriptors and find matches against stored cases
- Make sure to:
  1. Install Python dependencies: `npm run python-service:install`
  2. Run the service: `npm run python-service`
  3. Keep `PYTHON_SERVICE_URL` (or the default `http://localhost:5000`) reachable from the Next.js server

## Production Deployment

### Build for Production

```bash
npm run build
npm start
```

### Important Notes for Production

1. **Security**
   - Change `JWT_SECRET` to a strong random string
   - Use HTTPS (required for push notifications)
   - Set up proper CORS policies
   - Validate and sanitize all inputs

2. **Image Storage**
   - Consider using cloud storage (AWS S3, Cloudinary, etc.) instead of local filesystem
   - Implement image compression and optimization

3. **Face Recognition**
   - Ensure the Python DeepFace service is running reliably (consider process managers like pm2/systemd)
   - Optionally move the Python service to a separate container or VM for scaling

4. **Database**
   - Use MongoDB Atlas or a managed database service
   - Set up regular backups
   - Implement proper indexing

5. **Notifications**
   - Ensure HTTPS is enabled (required for push notifications)
   - Test notification delivery across different browsers

6. **Geolocation**
   - Consider using a geocoding service for better address resolution
   - Implement location validation

## Troubleshooting

### Push Notifications Not Working
- Ensure HTTPS is enabled (localhost works for development)
- Check that VAPID keys are correctly set
- Verify service worker is registered
- Check browser console for errors

### Image Matching Not Working
- Ensure the Python DeepFace service is running (`npm run python-service`)
- Verify `PYTHON_SERVICE_URL` is correctly set and reachable
- Check Python service logs for DeepFace / model-loading errors
- Ensure images contain clear, front-facing faces

### Database Connection Issues
- Verify MongoDB is running (if local)
- Check connection string in `.env.local`
- Ensure network access is allowed (for MongoDB Atlas)

## Support

For issues or questions, please refer to the project documentation or create an issue in the repository.

