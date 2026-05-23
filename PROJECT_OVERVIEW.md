## Child Safety Platform – Project Overview

This document explains the overall idea, core flows, and basic technical details of the project so it is easy to understand and present.

---

## 1. Problem Statement

When a child goes missing, parents, police, and the public often work with incomplete information and slow communication channels. Photos, locations, and updates are scattered across social media, WhatsApp groups, and posters, which makes it hard to:

- Quickly broadcast a verified missing‑child alert.
- Systematically collect “found child” reports from the community.
- Use technology to match photos and locations in real time.

This project solves that gap with a **central, AI‑assisted child safety platform**.

---

## 2. High‑Level Solution

The system connects two main user roles:

- **Parents** – register a missing child with a clear photo, description, and last‑seen location.
- **Angels (Volunteers / Public)** – report a found child with a photo and current location.

The backend then:

1. Extracts **face descriptors** (numeric embeddings) from each uploaded photo using a Python DeepFace service.
2. Stores these descriptors with child records in MongoDB.
3. When an Angel reports a found child, compares the new descriptor with all missing children descriptors.
4. If similarity is above a threshold, automatically:
   - Marks a **potential match**.
   - Notifies the parent via push notification.
   - Shows detailed match information in the web UI.

In parallel, the platform uses **geolocation‑based alerts** so nearby users can be notified when a child is reported missing within a certain radius.

---

## 3. Core User Flows

### 3.1 Parent – Register Missing Child

1. Parent logs in and opens the **Parent Portal**.
2. Fills in:
   - Child name, age, gender, description.
   - Last seen location (map / coordinates + address).
   - Alert radius (e.g. 5–10 km).
   - A clear, front‑facing photo of the child.
3. Backend (`app/api/missing/register/route.js`):
   - Saves the image under `public/uploads/` with a sanitized filename.
   - Sends the image to the Python service to extract a **face descriptor**.
   - Stores the child record + descriptor in MongoDB (`MissingChild` model).
   - Sends **push notifications** to users within the alert radius.

Result: the child is now in the **missing children database** and ready for AI matching.

### 3.2 Angel – Report Found Child

1. Angel logs in and opens the **Angel / Report Found Child** page.
2. Provides:
   - A clear photo of the found child.
   - Current location (via browser geolocation).
   - Optional notes / additional information.
3. Backend (`app/api/found/register/route.js`):
   - Saves the image under `public/uploads/` with a sanitized filename.
   - Extracts a face descriptor via the Python service.
   - Calls `findMatchingChildren(descriptor, threshold)` to compare with all missing children descriptors.
   - If **similarity ≥ threshold** (configurable, default around 60%):
     - Creates a `FoundChild` record with `matchedWith` and `matchConfidence`.
     - Sends push notifications to the matched child’s parent.
     - Returns match details (IDs, names, similarity scores) to the frontend.

4. Frontend (`app/angel/page.js`):
   - Shows a **“Match found” banner**.
   - Renders side‑by‑side cards for Found vs Missing child.
   - Displays parent contact information and match confidence percentage.

Result: parents and volunteers get fast, AI‑assisted guidance that this found child may be the missing one.

---

## 4. Facial Recognition – How It Works

- A separate Python Flask service (`python-service/app.py`) uses **DeepFace / FaceNet** to:
  - Detect faces in an image.
  - Generate a 128‑D numeric **descriptor** for each face.
- The Next.js backend talks to this service via HTTP:
  - `/extract-face` – returns the descriptor for a single face image.
- Descriptors are stored in MongoDB for both `MissingChild` and `FoundChild`.
- Matching is performed in **Node.js** (`lib/pythonFaceRecognition.js`):
  - Computes **Euclidean distance** between descriptors.
  - Converts distance to a **0–100 similarity score**.
  - Applies a threshold to decide whether two faces are a potential match.

This design keeps the heavy ML work in Python while ensuring matching is deterministic and fully under our control in the Node.js layer.

---

## 5. Tech Stack Summary

- **Frontend**: Next.js 14 (App Router), React, modern UI components.
- **Backend**: Next.js API routes with Node.js runtime, JWT authentication.
- **Database**: MongoDB + Mongoose models (`User`, `MissingChild`, `FoundChild`).
- **AI / Face Recognition**: Python Flask service with DeepFace / FaceNet.
- **Notifications**: Web Push (VAPID keys), push subscriptions stored per user.
- **Location & Radius Alerts**: Browser Geolocation API + server‑side distance calculations.

---

## 6. Why This Project Is Useful

- Centralizes missing and found child reports in one platform.
- Uses **AI facial matching** to assist, not replace, human judgment.
- Speeds up the time between a child being reported missing and potential sightings being connected.
- Engages the community (“Angels”) in a structured, privacy‑aware way.

This overview can be used directly in documentation, presentations, or viva explanations to quickly explain how the project works end‑to‑end.

