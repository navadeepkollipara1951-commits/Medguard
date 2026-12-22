# MEDGUARD Backend API Documentation

Base URL (production default): `https://medguard-cqmw.onrender.com`  
All API routes below are prefixed with `/api`. Protected routes require the header:

```text
Authorization: Bearer <JWT_TOKEN>
```

## Health Endpoints

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/` | No | Service metadata and DB state. |
| `GET` | `/api/health` | No | Liveness/DB check (`200` healthy / `503` unhealthy). |
| `GET` | `/api/health/ready` | No | Readiness probe with MongoDB admin ping. |

## Authentication (`/api/auth`)

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | No | Register new account (`email`, `password`, `fullName`/`name`). |
| `POST` | `/api/auth/login` | No | Authenticate and receive JWT token. |
| `POST` | `/api/auth/reset-password` | No | Password reset endpoint. |
| `POST` | `/api/auth/firebase-migrate` | No | Migrate/link Firebase authenticated user. |
| `GET` | `/api/auth/:userId/avatar` | No | Stream user avatar image from GridFS. |
| `GET` | `/api/auth/me` (`profile`, `verify`) | Yes | Get authenticated user profile. |
| `POST` | `/api/auth/refresh` | Yes | Refresh JWT token. |
| `PUT/PATCH/POST` | `/api/auth/profile` | Yes | Update user profile details. |
| `POST` | `/api/auth/logout` | Yes | Log out user session. |
| `POST/DELETE` | `/api/auth/me/avatar` (`profile/avatar`) | Yes | Upload or remove profile avatar. |

## Users (`/api/users`)

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/users/:userId/avatar` (`/avatar/:userId`) | No | Public avatar streaming endpoint for `Image.network`. |
| `GET` | `/api/users/me` (`/profile`) | Yes | Retrieve current user profile. |
| `PUT/PATCH/POST` | `/api/users/me` (`/profile`) | Yes | Update current user profile. |
| `POST/DELETE` | `/api/users/me/avatar` (`/avatar`, `/profile/avatar`) | Yes | Upload or delete profile avatar. |

## Medicines (`/api/medicines`)

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/medicines` | Yes | List user medicines. |
| `POST` | `/api/medicines` | Yes | Add medicine reminder. |
| `PUT` | `/api/medicines/:medicineId` | Yes | Update medicine details. |
| `DELETE` | `/api/medicines/:medicineId` | Yes | Delete medicine. |
| `POST` | `/api/medicines/log` | Yes | Log taken/skipped/snoozed medication action. |
| `GET` | `/api/medicines/logs` | Yes | Retrieve medication adherence logs. |

## Health Vault Records (`/api/health-records`)

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health-records` | Yes | List user health records (optional `?category=` / `?type=`). |
| `GET` | `/api/health-records/:recordId` | Yes | Retrieve single health record metadata. |
| `POST` | `/api/health-records` | Yes | Create metadata/note-only record. |
| `POST` | `/api/health-records/upload` | Yes | Multipart upload (`file` field, max 30 MB) to GridFS. |
| `GET` | `/api/health-records/:recordId/download` (`/download/:recordId`) | Yes | Authenticated binary file stream from GridFS. |
| `PATCH/PUT` | `/api/health-records/:recordId` | Yes | Update record metadata and optional replacement file. |
| `DELETE` | `/api/health-records/:recordId` | Yes | Delete record and its GridFS file. |

## Appointments (`/api/appointments`)

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/appointments` | Yes | List user appointments. |
| `POST` | `/api/appointments` | Yes | Create new appointment. |
| `PUT` | `/api/appointments/:appointmentId` | Yes | Update appointment details. |
| `PATCH` | `/api/appointments/:appointmentId/status` | Yes | Update appointment status (e.g., completed, cancelled). |
| `GET` | `/api/appointments/:appointmentId/pdf` | Yes | Download appointment PDF receipt. |
| `DELETE` | `/api/appointments/:appointmentId` | Yes | Delete appointment. |

## Emergency SOS & Contacts (`/api/emergency`)

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/emergency/contacts` | Yes | List emergency contacts. |
| `POST` | `/api/emergency/contacts` | Yes | Add emergency contact. |
| `PUT/PATCH` | `/api/emergency/contacts/:contactId` | Yes | Update emergency contact. |
| `PATCH` | `/api/emergency/contacts/:contactId/primary` | Yes | Mark contact as primary. |
| `DELETE` | `/api/emergency/contacts/:contactId` | Yes | Delete emergency contact. |
| `POST` | `/api/emergency/sos/trigger` | Yes | Log SOS event (triggerType, latitude, longitude, address). |
| `GET` | `/api/emergency/sos/history` | Yes | Retrieve SOS event history. |

## Wellness (`/api/wellness`)

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/wellness/water` | Yes | Get daily water intake data. |
| `POST` | `/api/wellness/water` | Yes | Log water intake amount. |
| `POST` | `/api/wellness/water/undo` | Yes | Undo last water log. |
| `POST` | `/api/wellness/water/reset` | Yes | Reset daily water intake. |
| `GET` | `/api/wellness/bmi` | Yes | Retrieve BMI history. |
| `POST` | `/api/wellness/bmi` | Yes | Save BMI record. |

## AI Assistant (`/api/ai`)

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/ai/chat` | Yes | Submit prompt & conversation history for Gemini AI triage with emergency detection and offline fallback. |
| `POST` | `/api/ai/risk-assessment` | Yes | Basic vitals/symptom risk assessment. |

## Hospitals (`/api/hospitals`)

| Method | Path | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/hospitals/nearby` | No | Discover nearby hospitals (`lat`, `lng`, `radius`, `city`) via OpenStreetMap. |
