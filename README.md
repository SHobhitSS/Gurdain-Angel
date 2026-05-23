# Child Safety Web Application

A comprehensive child safety platform that helps parents register missing children and enables community members (Angels) to report found children. The system uses AI-powered image matching and geolocation-based alerts to facilitate quick reunification.

## Features

1. **User Registration & Notifications**: Secure registration with push notification support
2. **Information Dashboard**: Comprehensive information about government child safety features
3. **Parent Portal**: Register missing children with photos and location data
4. **Angel Portal**: Report found children with photos and geolocation
5. **AI Image Matching**: Automatic matching of found children with missing children reports (70% similarity threshold)
6. **Geolocation Alerts**: Real-time notifications to users within a specified radius when a child is reported missing

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Backend**: Next.js API Routes, Express
- **Database**: MongoDB with Mongoose
- **Image Processing & Face Recognition**: Python **DeepFace** service (Flask) consumed via `lib/pythonFaceRecognition.js`
- **Notifications**: Web Push API
- **Geolocation**: Browser Geolocation API, geolib for distance calculations

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Set up MongoDB (local or cloud):
   - Install MongoDB locally or use MongoDB Atlas
   - Update `MONGODB_URI` in `.env.local`

3. Generate VAPID keys for push notifications:
```bash
npx web-push generate-vapid-keys
```
   - Copy the public and private keys to `.env.local`

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── app/                        # Next.js app directory (App Router)
│   ├── api/                    # Backend API routes (Node.js runtime)
│   │   ├── auth/               # Login / register / JWT
│   │   ├── missing/            # Missing child registration + queries
│   │   ├── found/              # Found child registration + matching
│   │   ├── notifications/      # Web push subscription + VAPID key
│   │   ├── location/           # User location updates (for radius alerts)
│   │   └── stats/children      # Dashboard stats endpoints
│   ├── dashboard/              # Main dashboard (after login)
│   ├── parent/                 # Parent portal (register / manage missing cases)
│   ├── angel/                  # Angel portal (report found child)
│   └── match/[foundId]/[missingId]/  # Detailed match view
├── components/                 # Reusable React UI components
├── lib/                        # Shared utilities (API helper, DB, auth, matching)
│   ├── api.js                  # Frontend API wrapper (fetch + error handling)
│   ├── db.js                   # MongoDB connection via Mongoose
│   ├── auth.js                 # JWT verification helpers
│   ├── notifications.js        # Web push sending helpers
│   └── pythonFaceRecognition.js# Bridge to Python service + local matching
├── models/                     # Mongoose schemas
│   ├── User.js                 # Users (parents, angels)
│   ├── MissingChild.js         # Missing child records + face descriptors
│   └── FoundChild.js           # Found child reports + match info
├── public/                     # Static assets and uploaded images
│   ├── sw.js                   # Service worker for push notifications
│   └── uploads/                # All uploaded child photos (sanitized filenames)
├── python-service/             # Separate Python Flask/DeepFace microservice
│   ├── app.py                  # Face extraction / health endpoints
│   ├── start.sh / start.bat    # Convenience scripts to start the service
│   └── README.md               # Python service setup and details
└── styles / config files       # Global styles, ESLint/Prettier, etc.
```

## Architecture & Data Flow (Technical)

### Authentication & Roles

- Users register and log in via **Next.js API routes** under `app/api/auth/`.
- On successful login, the server returns a **JWT token** which is stored on the client (e.g. `localStorage`).
- Subsequent API calls include `Authorization: Bearer <token>`; server verifies JWT in `lib/auth.js` and attaches `userId` to the request.
- Two main roles:
  - **Parent** – can register and manage missing child reports.
  - **Angel** – can submit found child reports.

### Data Models (MongoDB + Mongoose)

- `User`
  - Basic details (name, email, password hash, role).
  - `notificationSubscription` for Web Push (VAPID).
- `MissingChild`
  - `parentId` → reference to `User`.
  - `childName`, `age`, `gender`, `description`.
  - `image` → URL under `/uploads/...`.
  - `imageDescriptor` → array of numbers (face embedding from Python).
  - `lastSeenLocation` → `{ latitude, longitude, address }`.
  - `alertRadius` (km), `status` (missing, found, closed).
- `FoundChild`
  - `angelId` → reporting `User`.
  - `image`, `imageDescriptor`.
  - `location` → where the child was found.
  - `additionalInfo`.
  - `matchedWith` → `MissingChild._id` if a potential match was found.
  - `matchConfidence` → similarity score (0–100).

### Face Recognition Pipeline

1. **Image Upload**
   - Frontend sends a `FormData` object with:
     - `image` (file), location fields, and text fields.
   - Backend API (missing/found routes) saves images to `public/uploads/<timestamp>-<sanitized-name>`.
   - Filenames are sanitized (remove spaces, `#`, special characters) to avoid 404s.

2. **Descriptor Extraction (Python)**
   - Node.js calls the Python Flask service (`python-service/app.py`) at `PYTHON_SERVICE_URL`.
   - Endpoint: `POST /extract-face` with image as base64.
   - Python runs **DeepFace / FaceNet**:
     - Detects a face.
     - Generates a 128‑D descriptor (embedding).
     - Returns JSON with `descriptor: [float, float, ...]`.
   - Node.js stores this descriptor along with the child record in MongoDB.

3. **Matching Logic (Node.js)**
   - Implemented in `lib/pythonFaceRecognition.js`:
     - `extractFaceDescriptor(imagePath)` – wraps the Python call.
     - `findMatchingChildren(descriptor, threshold)` – compares one descriptor against all missing children.
   - Matching uses **pure Node.js Euclidean distance** between descriptors:
     1. Fetch all `MissingChild` documents with a non‑null `imageDescriptor` and `status: 'missing'`.
     2. For each child:
        - Compute Euclidean distance between the found child descriptor and the missing child descriptor.
        - Convert distance to a **similarity score (0–100)**:
          - Smaller distance → higher similarity.
        - If similarity ≥ threshold (default ~60, configurable by `MATCH_THRESHOLD`), record it as a potential match.
     3. Sort matches by similarity descending and return them.

4. **Why matching works reliably**
   - Both missing and found descriptors are generated by the **same Python model**, making distances consistent.
   - Matching is done locally in Node.js (no remote “compare” endpoint), so:
     - No scale mismatch.
     - Easier debugging.
     - Deterministic results for the same images.

### Notification Flow

- When a parent registers a missing child:
  - If latitude/longitude are present, the server calls `sendNotificationToRadius`:
    - Finds users whose last known location is within `alertRadius` km.
    - Sends a **Web Push** notification (via `web-push` library) with:
      - Title/body.
      - Icon/badge.
      - Data payload pointing to `/missing/<childId>`.

- When an Angel reports a found child and a match is detected:
  - The server sends a push notification to the matched **parent** (if they have a subscription):
    - Includes match similarity and a deep link to `/match/<foundId>/<missingId>`.
  - The Angel’s UI shows:
    - A green “Match found” banner.
    - Side‑by‑side comparison of photos and details.
    - Parent contact information.

### Frontend Pages (High‑Level)

- `app/page.js` – Landing page.
- `app/register/` – User registration.
- `app/login/` – Login screen.
- `app/dashboard/` – After login:
  - Shows current stats, nearby alerts, list of children, FAQs, etc.
- `app/parent/` – Parent portal to:
  - Register a missing child.
  - View and manage existing cases.
- `app/angel/` – Angel portal to:
  - Report found child (photo + location).
  - See immediate match results.
- `app/match/[foundId]/[missingId]/` – Detailed, read‑only view of a particular match.

---

## Environment Variables

- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `VAPID_PUBLIC_KEY`: VAPID public key for push notifications
- `VAPID_PRIVATE_KEY`: VAPID private key for push notifications
- `VAPID_EMAIL`: Email for VAPID
- `NEXT_PUBLIC_APP_URL`: Application URL
- `PYTHON_SERVICE_URL`: URL of the Python face recognition service (e.g. `http://localhost:4000`)
- `MATCH_THRESHOLD`: Optional numeric similarity threshold (0–100) for matches (default ~60)

## Quick Start

### Automated Setup (Recommended)
```bash
npm install
npm run setup
npm run generate-vapid
# Edit .env.local with your MongoDB URI
npm run dev
```

### Manual Setup
1. Install dependencies: `npm install`
2. Set up MongoDB (local or Atlas)
3. Generate VAPID keys: `npm run generate-vapid`
4. Configure `.env.local` with your keys and MongoDB URI
5. Run: `npm run dev`
6. Open http://localhost:3000

See `QUICK_START.md` for quick setup or `SETUP.md` for detailed instructions.

## Important Notes

- **Image Matching / Face Recognition**: The application uses a separate Python service (`python-service/app.py`) powered by DeepFace (FaceNet) for extracting face descriptors and matching missing/found children. Ensure this service is running (see `SETUP.md`) and that `PYTHON_SERVICE_URL` points to it.
- **Logo**: Add your logo image to `/public/logo.png` for notifications
- **HTTPS**: Push notifications require HTTPS in production (localhost works for development)

## License

MIT

