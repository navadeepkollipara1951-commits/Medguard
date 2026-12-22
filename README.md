# MEDGUARD — AI-Powered Healthcare Assistance & Emergency Support

[![Flutter](https://img.shields.io/badge/Flutter-3.x%20%7C%20Dart%203.12+-02569B?logo=flutter)](https://flutter.dev)
[![Express](https://img.shields.io/badge/Backend-Express%205%20%7C%20Node.js-000000?logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas%20%2B%20GridFS-47A248?logo=mongodb)](https://www.mongodb.com/atlas)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%7C%20Firestore%20%7C%20Storage%20%7C%20FCM-FFCA28?logo=firebase)](https://firebase.google.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**MEDGUARD** is a cross-platform Flutter healthcare application (Android and Web, with desktop platform scaffolds) paired with a Node.js/Express REST API backend and MongoDB Atlas storage. It brings together AI-assisted health guidance, hospital discovery via OpenStreetMap, emergency SOS tools, medication reminders, appointment management, a private Health Vault, and daily wellness tracking.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Problem Statement](#problem-statement)
3. [Proposed Solution](#proposed-solution)
4. [Key Features](#key-features)
5. [Technology Stack](#technology-stack)
6. [System Architecture](#system-architecture)
7. [Application Workflow](#application-workflow)
8. [Firebase Integration](#firebase-integration)
9. [AI Integration](#ai-integration)
10. [Installation Instructions](#installation-instructions)
11. [Environment Configuration](#environment-configuration)
12. [How to Run Locally](#how-to-run-locally)
13. [Screenshots](#screenshots)
14. [Project Directory Structure](#project-directory-structure)
15. [Testing Instructions](#testing-instructions)
16. [Future Enhancements](#future-enhancements)
17. [Contributors](#contributors)
18. [License](#license)

---

## Project Overview

MEDGUARD helps individuals organize essential medical records, stay on top of medications and appointments, locate nearby healthcare facilities using OpenStreetMap, access structured health education and symptom triage powered by Google Gemini (with offline fallback), and quickly prepare an emergency alert SMS with their GPS location.

## Problem Statement

Everyday healthcare management is fragmented across paper prescriptions, PDF lab reports, separate reminder apps, and map searches. During urgent moments, finding a nearby hospital or sharing location details with a trusted contact quickly can be difficult—especially when connectivity is unreliable.

## Proposed Solution

MEDGUARD unifies personal health management and emergency preparedness into one responsive Flutter interface backed by:
- A Node.js/Express 5 API with MongoDB Atlas & GridFS for persistent records, appointments, medicines, wellness metrics, and emergency contacts.
- Firebase services (Core, Auth, Cloud Firestore, Storage, Cloud Messaging, Analytics) with strict per-user security rules.
- Server-side Google Gemini integration (`x-goog-api-key` header) with emergency red-flag triage and a local clinical-topic fallback engine when offline or unconfigured.
- OpenStreetMap (Nominatim & Overpass) hospital discovery with progressive radius expansion (`5km → 10km → 20km → 50km`).

---

## Key Features

Verified against the current codebase (`lib/` and `backend/`):

- **AI Health Assistant (`lib/screens/ai/`, `lib/services/medguard_ai_service.dart`)**: Hybrid pipeline routing authenticated requests to `/api/ai/chat` (Google Gemini REST API on the backend) with automatic emergency red-flag detection and structured offline clinical fallback guidance. Includes a safety filter (`health_safety_filter.dart`) that enforces non-diagnostic disclaimers.
- **Nearby Hospitals & Maps (`lib/screens/hospitals/`, `lib/screens/maps/`, `lib/services/hospital_service.dart`)**: Real-time OpenStreetMap hospital/clinic discovery using progressive radius search, 10-minute in-memory caching, in-flight request deduplication, interactive `flutter_map` views, and dialer handoff.
- **Emergency SOS (`lib/screens/emergency/`, `lib/services/emergency_service.dart`)**: Logs SOS events to the backend (`POST /api/emergency/sos/trigger`) and locally, attaches live GPS coordinates (when permitted), and opens the device's SMS composer pre-filled for the user's primary emergency contact. Also provides direct calling links (108/112) and fall-detection settings UI.
  > **Disclaimer:** MEDGUARD does **not** silently dispatch emergency services in the background. Users must confirm and send the pre-filled SMS or place a call using the dialer.
- **Health Vault (`lib/screens/vault/`, `backend/src/controllers/healthRecordController.js`)**: Upload, list, edit, download, and delete medical documents (PDF/images/docs up to 30 MB). Files are stored in MongoDB Atlas GridFS (`vault_files` bucket) and served exclusively via JWT-authenticated, owner-scoped download endpoints.
- **Medicines & Local Notifications (`lib/screens/medicines/`, `lib/services/notification_service.dart`)**: Manage medication schedules, dosages, stock counts, and adherence logs with local notifications via `flutter_local_notifications` and `timezone`.
- **Appointments (`lib/screens/addons/appointments_page.dart`)**: Create, update, track status (upcoming/completed/cancelled), delete, and export PDF appointment receipts.
- **Wellness Tracking (`lib/screens/wellness/`, `lib/core/utils/bmi_calculator.dart`)**: Daily water intake tracker with undo/reset and BMI calculator synced with user profile metrics.
- **Additional Screens**: Prescription scanner UI (`prescription_scanner_page.dart`), QR medical profile (`qr_medical_profile_page.dart`), family health dashboard (`family_health_dashboard_page.dart`), health risk prediction (`health_risk_prediction_page.dart`), diet & fitness, health analytics, mental wellness, notification center, ambulance assistance, and settings.
- **Responsive Android & Web UI**: Material 3 theme with responsive layouts (desktop sidebar vs. mobile navigation bar), loading skeletons, empty states, and error views.

---

## Technology Stack

| Layer | Actual Packages / Technologies |
| :--- | :--- |
| **Client Framework** | Flutter 3.x, Dart SDK `^3.12.2`, Material 3 |
| **State Management** | `ChangeNotifier`, `StatefulWidget` (`lib/controllers/dashboard_controller.dart`) |
| **Firebase** | `firebase_core`, `firebase_auth`, `cloud_firestore`, `firebase_storage`, `firebase_messaging`, `firebase_analytics` |
| **AI** | `google_generative_ai` (client optional key), Gemini REST API via native `fetch` on backend |
| **Maps & Location** | `flutter_map`, `latlong2`, `geolocator`, OpenStreetMap (Nominatim & Overpass APIs) |
| **Notifications & Device** | `flutter_local_notifications`, `timezone`, `flutter_timezone`, `permission_handler`, `sensors_plus`, `speech_to_text`, `url_launcher` |
| **Files & PDF** | `file_picker`, `image_picker`, `pdf`, `printing`, `share_plus` |
| **Local Storage** | `shared_preferences`, `sqflite`, `sqflite_common_ffi` |
| **Backend** | Node.js (CommonJS), Express `^5.0.1`, Mongoose `^8.9.3`, `cors`, `dotenv`, `bcryptjs`, `jsonwebtoken`, `multer`, `pdfkit`, `uuid` |
| **Database & File Storage** | MongoDB Atlas + GridFS (`vault_files` & `avatars` buckets) |

---

## System Architecture

See [docs/architecture.md](docs/architecture.md) for the complete architecture diagram and layer breakdown.

```mermaid
flowchart LR
    Client["Flutter App (Android / Web)"] -->|"HTTPS + JWT"| API["Express 5 API (backend/)"]
    Client --> Firebase["Firebase (Auth / Firestore / Storage / FCM)"]
    Client --> OSM["OpenStreetMap (Nominatim / Overpass)"]
    API --> Mongo[("MongoDB Atlas + GridFS")]
    API --> Gemini["Google Gemini REST API"]
    API --> OSM
```

---

## Application Workflow

1. **Splash & Onboarding**: Checks onboarding state (`OnboardingService`) and initializes Firebase, FCM (`MessagingService`), and local notifications (`NotificationService`).
2. **Authentication (`AuthGate`)**: Users register or sign in via the backend auth API (`/api/auth/register`, `/api/auth/login`) with JWT session caching in `ApiClient`.
3. **Dashboard & Core Navigation**: Quick actions and bottom/sidebar navigation provide access to Medicines, Health Vault, Hospitals/Maps, AI Assistant, Water Intake, BMI, Appointments, Emergency SOS, and Profile/Settings.
4. **Cloud Sync with Graceful Fallback**: Repositories communicate with the configured backend URL and gracefully degrade to local cache / offline fallback when network requests fail.

---

## Firebase Integration

Firebase is configured via `lib/firebase_options.dart` and `android/app/google-services.json`.
Security rules are defined in [firestore.rules](firestore.rules) and [storage.rules](storage.rules), enforcing strict user isolation (`request.auth != null && request.auth.uid == userId`).

See [docs/firebase-configuration.md](docs/firebase-configuration.md) for setup and rule deployment instructions.

---

## AI Integration

- **Primary Path**: `MedGuardAIService` sends authenticated requests to `POST /api/ai/chat`. The backend keeps `GEMINI_API_KEY` strictly server-side and passes it in the `x-goog-api-key` HTTP header.
- **Emergency Triage**: Critical red-flag queries (e.g., chest pain, stroke signs, breathing difficulty) trigger immediate 108/112/911 emergency care guidance before any external API call.
- **Fallback Engine**: If Gemini is unconfigured, times out, or returns errors, both backend and client provide structured non-diagnostic fallback guidance.

---

## Installation Instructions

See [docs/setup-guide.md](docs/setup-guide.md) for full details.

```bash
git clone https://github.com/navadeepkollipara1951-commits/MedGuard.git
cd MedGuard
flutter pub get
```

---

## Environment Configuration

### Backend (`backend/.env`)

Copy the provided template and fill in your credentials (never commit `backend/.env`):

```bash
cd backend
cp .env.example .env
```

Required variables:
- `MONGODB_USERNAME`, `MONGODB_PASSWORD`, `MONGODB_HOST`, `DB_NAME`
- `JWT_SECRET` (minimum 16 characters; server fails fast if missing)
- `JWT_EXPIRES_IN` (defaults to `7d`)
- `GEMINI_API_KEY` (optional; enables live Gemini responses on `/api/ai/chat`)
- `ALLOWED_ORIGINS` (optional comma-separated list of allowed web origins)

### Flutter Client

Override the backend base URL at build/run time using `--dart-define`:

```bash
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:5001
```

Default production URL (configured in `lib/core/config/api_config.dart`): `https://medguard-cqmw.onrender.com`.

---

## How to Run Locally

```bash
# Terminal 1 — Backend (optional, requires Node 18+ and backend/.env)
cd backend && npm install && npm start

# Terminal 2 — Flutter client
flutter run -d chrome --dart-define=API_BASE_URL=http://localhost:5001
# or Android:
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:5001
```

---

## Screenshots

> Screenshots have not been added to this repository yet. Add verified Android and Web captures under `docs/screenshots/` and link them here.

---

## Project Directory Structure

```text
MedGuard/
├── android/                  # Android platform project
├── ios/                      # iOS platform scaffold
├── web/                      # Flutter Web entry & manifest
├── linux/, macos/, windows/  # Desktop platform scaffolds
├── assets/                   # App icons and images
├── backend/                  # Node.js / Express 5 REST API
│   ├── config/               # MongoDB Atlas connection config
│   ├── scripts/              # DB & API verification scripts
│   ├── src/
│   │   ├── controllers/      # Route handlers (Auth, AI, Vault, etc.)
│   │   ├── middleware/       # JWT auth middleware
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # Express route definitions
│   │   ├── services/         # GridFS storage & PDF services
│   │   └── utils/            # JWT utility
│   ├── .env.example          # Environment variable template
│   ├── index.js              # Server entrypoint
│   └── package.json
├── docs/                     # Architecture, setup, API, Firebase & testing docs
├── lib/
│   ├── app/                  # App root, AuthGate, routes, theme
│   ├── controllers/          # Dashboard controller
│   ├── core/                 # API client, config, DB helper, errors, utils
│   ├── models/               # Data models
│   ├── repositories/         # Data access repositories
│   ├── screens/              # Application screens
│   ├── services/             # AI, hospitals, SOS, notifications, FCM, PDF
│   ├── widgets/              # Reusable UI components
│   ├── firebase_options.dart # FlutterFire client config
│   └── main.dart             # App entrypoint
├── test/                     # 22 unit & widget test files
├── firestore.rules           # Cloud Firestore security rules
├── storage.rules             # Firebase Storage security rules
├── pubspec.yaml              # Flutter dependencies
└── README.md
```

---

## Testing Instructions

```bash
flutter analyze
flutter test
```

Latest verified test run:
- `flutter analyze`: **No issues found**
- `flutter test`: **164 / 164 tests passed**

See [docs/testing-guide.md](docs/testing-guide.md) and [docs/api-documentation.md](docs/api-documentation.md) for more details.

---

## Future Enhancements

- Add CI workflow (GitHub Actions) to run `flutter analyze`, `flutter test`, and backend syntax checks on every PR.
- Add verified application screenshots for Android and Web.
- Add rate limiting middleware (e.g., `express-rate-limit`) on auth and AI endpoints.
- Add automated integration tests against a staging MongoDB Atlas database.
- Support optional server-side SMS gateway integration for SOS alerts (with explicit user consent).

---

## Contributors

- **Kollipara Nvsp Navadeep** — [@navadeepkollipara1951-commits](https://github.com/navadeepkollipara1951-commits)

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
