## Project Run Instructions

This document explains how to run the full system: the Next.js app, MongoDB, and the Python DeepFace facial-recognition service.

---

### 1. Prerequisites

- **Node.js**: v18+ (recommended) with `npm`
- **Python**: Python 3.9+ (already used via `.venv`)
- **MongoDB**: Local instance or MongoDB Atlas cluster
- **Git / Terminal**: Any standard terminal on macOS

---

### 2. Environment Variables (`.env.local`)

File: `.env.local` in the project root (`Final Year`).

Make sure the following keys exist and are correctly set:

- **MongoDB**
  - `MONGODB_URI=<your MongoDB connection string>`
- **JWT**
  - `JWT_SECRET=<strong random secret>`
- **Push Notifications (VAPID)**
  - `VAPID_PUBLIC_KEY=<your generated VAPID public key>`
  - `VAPID_PRIVATE_KEY=<your generated VAPID private key>`
  - `VAPID_EMAIL=mailto:<your-email@example.com>`
  - `NEXT_PUBLIC_VAPID_PUBLIC_KEY=<same public key for client>`
- **App URL**
  - `NEXT_PUBLIC_APP_URL=http://localhost:3000` (for local dev with Next.js on port 3000)
- **Python DeepFace Service**
  - `PYTHON_SERVICE_URL=http://localhost:5000`

> If you run the Python service on another port (e.g. 5001), update `PYTHON_SERVICE_URL` accordingly.

---

### 3. Install JavaScript / Node Dependencies

From the project root (`Final Year`):

```bash
cd "/Users/shobhitsingh/Desktop/Final Year "
npm install
```

This installs all Next.js, React, and backend dependencies.

---

### 4. Install Python / DeepFace Dependencies

From the same project root:

```bash
cd "/Users/shobhitsingh/Desktop/Final Year "
npm run python-service:install
```

This runs:

- `cd python-service && pip install -r requirements.txt`
- Installs **Flask**, **DeepFace**, **TensorFlow (tensorflow-macos)**, **OpenCV**, and related packages into the project `.venv`.

You usually need to do this **once per machine** (or whenever you recreate the virtualenv).

---

### 5. Run the Python DeepFace Service

From the project root:

```bash
cd "/Users/shobhitsingh/Desktop/Final Year "
npm run python-service
```

This runs the Flask app:

- Code: `python-service/app.py`
- Default URL: `http://localhost:5000`

You should see logs similar to:

```text
Starting Advanced Facial Recognition Service
Model: Facenet
Default Threshold: 70%
Service will start on http://localhost:5000
 * Serving Flask app 'app'
 * Debug mode: on
```

> **Keep this terminal window running** as long as you are using the app. The Next.js backend calls this service for face descriptor extraction and matching.

#### Port 5000 already in use

If you see:

```text
Address already in use
Port 5000 is in use by another program.
```

Fix it by either:

- **Freeing port 5000**:

  ```bash
  lsof -i :5000
  kill -9 <PID_FROM_PREVIOUS_COMMAND>
  ```

  Then run `npm run python-service` again.

- **Or using another port** (e.g. 5001):

  1. Run:

     ```bash
     cd "/Users/shobhitsingh/Desktop/Final Year /python-service"
     python3 app.py  # after editing app.run(...) to port=5001
     ```

  2. Set in `.env.local`:

     ```env
     PYTHON_SERVICE_URL=http://localhost:5001
     ```

  3. Restart `npm run dev`.

---

### 6. Run the Next.js Application

In a **separate terminal** (with the Python service already running):

```bash
cd "/Users/shobhitsingh/Desktop/Final Year "
npm run dev
```

You should see output like:

```text
▲ Next.js 14
- Local:        http://localhost:3000
```

Open the app in your browser:

- `http://localhost:3000`

---

### 7. Using the Application End‑to‑End

Once both servers are running:

1. **Register a user**
   - Go to the registration page.
   - Complete registration and login.
2. **Parent portal**
   - Open the Parent portal.
   - Register a missing child with:
     - Name, age, gender, description
     - Clear face photo
     - Location and alert radius
   - The backend will:
     - Store the case in MongoDB.
     - Send notifications within the radius.
     - Extract and store the face descriptor via the Python DeepFace service (if a face is detected).
3. **Angel portal**
   - Open the Angel portal.
   - Report a found child with:
     - Clear face photo
     - Current location and additional info
   - The backend will:
     - Save the report in the database.
     - Call the Python service to extract a descriptor.
     - Match against stored missing children via `/match-face`.
     - Notify parents if a match ≥ 70% similarity is found.

The UI remains driven entirely by the Next.js app; all heavy face-recognition logic happens in the Python service.

---

### 8. Common Issues & Troubleshooting

- **1. Python service not reachable**
  - Symptoms: Errors like _"Python face recognition service is unavailable"_ or 500 responses on `/api/missing/register` or `/api/found/register`.
  - Checks:
    - Ensure `npm run python-service` is running without errors.
    - Confirm `PYTHON_SERVICE_URL` matches the actual Python service URL.
    - Try opening `http://localhost:5000/health` in the browser or via `curl`.

- **2. Port conflicts on 5000**
  - See the “Port 5000 already in use” section above.

- **3. No face detected / multiple faces detected**
  - DeepFace may return errors if:
    - The face is too small, turned away, or poorly lit.
    - Multiple faces are in the same image.
  - Try another image with a single, clear, front-facing face.

- **4. MongoDB connection issues**
  - Make sure:
    - `MONGODB_URI` is correct.
    - The database is accessible from your machine/network.
    - For MongoDB Atlas, your IP is whitelisted.

- **5. Push notifications not working**
  - Confirm:
    - Browser has granted notification permission.
    - VAPID keys in `.env.local` are valid and consistent (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`).
    - You are using HTTPS in production (localhost is fine for dev).

---

### 9. Summary of Start Commands

In **Terminal 1** (Python / DeepFace service):

```bash
cd "/Users/shobhitsingh/Desktop/Final Year "
npm run python-service:install   # first time only
npm run python-service           # keep this running
```

In **Terminal 2** (Next.js app):

```bash
cd "/Users/shobhitsingh/Desktop/Final Year "
npm run dev
```

Then open `http://localhost:3000` in your browser.

