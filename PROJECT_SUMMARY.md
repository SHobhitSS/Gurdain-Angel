# Child Safety Platform - Project Summary

## Overview
A comprehensive web application designed to help reunite missing children with their families through community collaboration, AI-powered image matching, and geolocation-based alerts.

## Features Implemented

### 1. User Registration & Authentication ✅
- Secure user registration with email, password, name, and phone
- JWT-based authentication
- Role-based access (Parent, Angel, or Both)
- Browser notification permission request during registration
- Service worker registration for push notifications

### 2. Main Dashboard ✅
- Welcome page with user information
- Information about government child safety features:
  - Child protection laws
  - Emergency helplines (Childline: 1098, Police: 100)
  - Safety tips for parents
  - Mobile apps and resources
  - School safety programs
  - Community watch information
- Quick access to Parent and Angel portals
- Automatic location tracking

### 3. Parent Portal ✅
- Form to register missing children with:
  - Child's name, age, gender
  - Detailed description
  - Photo upload (required)
  - Automatic or manual location input
  - Customizable alert radius (default: 10km)
- Automatic notification to users within radius
- Image processing and face descriptor extraction

### 4. Angel Portal ✅
- Form to report found children with:
  - Photo upload (face must be visible)
  - Automatic geolocation capture
  - Additional information field
- Automatic AI-powered image matching
- Real-time match results display
- Automatic parent notification on match (≥70% similarity)

### 5. Image Matching System ✅
- Image descriptor extraction from uploaded photos
- Similarity calculation using cosine similarity
- Automatic matching against all active missing child reports
- 70% similarity threshold for matches
- Match confidence scoring

### 6. Geolocation Alert System ✅
- Automatic location capture from browser
- Location updates stored in database
- Radius-based notification system
- Real-time alerts to users within specified radius
- Distance calculation using geolib

### 7. Push Notifications ✅
- Web Push API integration
- VAPID key management
- Service worker for background notifications
- Notification click handling
- Custom notification payloads

## Technical Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **CSS** - Custom styling with modern design

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### Image Processing & Face Recognition
- **Sharp** - Image manipulation and processing
- **DeepFace (Python)** - CNN-based face embeddings via dedicated Flask service
- **Python Integration** - Next.js API routes call the Python DeepFace service for descriptor extraction and matching

### Notifications
- **Web Push API** - Browser push notifications
- **web-push** - Server-side push notification library
- **Service Worker** - Background notification handling

### Geolocation
- **Browser Geolocation API** - Location capture
- **geolib** - Distance calculations
- **OpenStreetMap Nominatim** - Reverse geocoding

## Project Structure

```
├── app/
│   ├── api/                    # API routes
│   │   ├── auth/              # Authentication endpoints
│   │   ├── missing/           # Missing child registration
│   │   ├── found/             # Found child registration
│   │   ├── notifications/     # Push notification subscription
│   │   └── location/          # Location updates
│   ├── dashboard/             # Main dashboard page
│   ├── parent/                # Parent portal
│   ├── angel/                 # Angel portal
│   ├── register/              # Registration page
│   ├── login/                 # Login page
│   └── page.js                # Home page
├── lib/                       # Utility functions
│   ├── auth.js               # Authentication helpers
│   ├── db.js                 # Database connection
│   ├── pythonFaceRecognition.js # Bridge to Python DeepFace service
│   └── notifications.js      # Notification helpers
├── models/                    # Database models
│   ├── User.js               # User model
│   ├── MissingChild.js       # Missing child model
│   └── FoundChild.js         # Found child model
└── public/                    # Static assets
    └── sw.js                 # Service worker
```

## Database Schema

### User
- Personal information (name, email, phone)
- Authentication (hashed password)
- Role (parent, angel, both)
- Notification subscription
- Location data

### MissingChild
- Child information (name, age, gender, description)
- Photo and face descriptor
- Last seen location
- Alert radius
- Status (missing, found, closed)
- Parent reference

### FoundChild
- Photo and face descriptor
- Location where found
- Additional information
- Matched missing child reference
- Match confidence score
- Angel reference

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Missing Children
- `POST /api/missing/register` - Register missing child

### Found Children
- `POST /api/found/register` - Register found child

### Notifications
- `POST /api/notifications/subscribe` - Subscribe to push notifications
- `GET /api/vapid-public-key` - Get VAPID public key

### Location
- `POST /api/location/update` - Update user location

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Input validation
- Secure file uploads
- CORS protection
- Environment variable management

## Future Enhancements

1. **Advanced Face Recognition**
   - Optimize DeepFace model selection and thresholds
   - Support multiple faces per image

2. **Real-time Updates**
   - WebSocket integration for live updates
   - Real-time match notifications

3. **Enhanced UI/UX**
   - Image gallery for cases
   - Map visualization
   - Case status tracking
   - Search and filter functionality

4. **Additional Features**
   - SMS notifications
   - Email notifications
   - Case management dashboard
   - Analytics and reporting
   - Multi-language support

5. **Mobile App**
   - React Native mobile application
   - Offline support
   - Camera integration

## Setup Requirements

See `SETUP.md` for detailed setup instructions.

Key requirements:
- Node.js 18+
- MongoDB (local or Atlas)
- VAPID keys for push notifications
- Environment variables configuration

## Production Considerations

1. **Security**
   - Use strong JWT secret
   - Enable HTTPS (required for notifications)
   - Implement rate limiting
   - Add input sanitization

2. **Performance**
   - Image optimization and CDN
   - Database indexing
   - Caching strategies
   - Load balancing

3. **Scalability**
   - Cloud storage for images
   - Database sharding
   - Microservices architecture
   - Queue system for notifications

4. **Compliance**
   - GDPR compliance
   - Data privacy regulations
   - Child protection laws
   - Secure data storage

## Testing

To test the application:
1. Register a new user
2. Allow notification permissions
3. Register a missing child (Parent portal)
4. Report a found child with similar photo (Angel portal)
5. Check for match notifications

## Support

For setup issues, refer to `SETUP.md`. For development questions, check the code comments and documentation.

