# MEDGUARD System Architecture

## 1. High-Level Overview

MEDGUARD is a cross-platform Flutter application (Android, Web, and desktop scaffold targets) paired with a Node.js/Express 5 REST backend backed by MongoDB Atlas and GridFS storage. Firebase services (Core, Auth, Cloud Firestore, Storage, Cloud Messaging, Analytics) are also initialized and configured alongside the backend API.

```mermaid
flowchart TD
    subgraph Client["Flutter Client (lib/)"]
        UI["Screens & Widgets (Material 3)"]
        Ctrl["DashboardController / ChangeNotifier"]
        Repos["Repositories (lib/repositories/)"]
        Services["Services (lib/services/)"]
        ApiClient["ApiClient (JWT Bearer + Retry)"]
        LocalDB["SharedPreferences / SQLite Cache"]
    end

    subgraph Backend["Node.js / Express 5 Backend (backend/)"]
        Express["Express API Server (backend/index.js)"]
        AuthMW["JWT Auth Middleware"]
        Controllers["Controllers (Auth, AI, Vault, Hospitals, etc.)"]
        Storage["GridFS Storage Engine (storageService.js)"]
    end

    subgraph External["External & Cloud Services"]
        MongoDB[("MongoDB Atlas + GridFS")]
        Firebase["Firebase (Auth, Firestore, Storage, FCM)"]
        Gemini["Google Gemini REST API"]
        OSM["OpenStreetMap (Nominatim & Overpass)"]
    end

    UI --> Ctrl
    UI --> Services
    Ctrl --> Repos
    Repos --> ApiClient
    Services --> ApiClient
    Services --> LocalDB
    Services --> Firebase
    Services --> OSM

    ApiClient -->|"HTTPS / JWT"| Express
    Express --> AuthMW
    AuthMW --> Controllers
    Controllers --> Storage
    Controllers --> MongoDB
    Storage --> MongoDB
    Controllers --> Gemini
    Controllers --> OSM
```

## 2. Flutter Client Structure (`lib/`)

| Directory | Responsibility |
| :--- | :--- |
| `lib/app/` | App bootstrap (`app.dart`), auth routing gate (`auth_gate.dart`), route definitions (`routes.dart`), Material 3 theme (`theme.dart`). |
| `lib/controllers/` | Reactive controller (`dashboard_controller.dart`). |
| `lib/core/api/` | Singleton `ApiClient` handling JWT persistence, expiry checking, bounded transient retries, multipart uploads, and authenticated binary downloads. |
| `lib/core/config/` | Compile-time configuration (`api_config.dart`, `ai_config.dart`). |
| `lib/core/database/` | Local SQLite helper (`database_helper.dart`). |
| `lib/core/errors/` | Typed application exceptions (`app_exception.dart`). |
| `lib/core/utils/` | BMI calculator, hydration advisor, image & phone helpers. |
| `lib/models/` | Strongly-typed data models (User, Medicine, HealthRecord, Appointment, Hospital, EmergencyContact, ChatMessage, AIResponse, etc.). |
| `lib/repositories/` | Data access layer separating screens from network/storage calls. |
| `lib/screens/` | Feature screens: Splash, Onboarding, Auth, Dashboard, AI Assistant, Nearby Hospitals, Explore Maps, Ambulance, Medicines, Health Vault, Appointments, Emergency SOS, Fall Detection, Family Health, Profile, Settings, Water Intake, QR Medical Profile, Risk Prediction, Prescription Scanner. |
| `lib/services/` | Domain services: Gemini/MedGuard AI hybrid pipeline, safety filter, offline fallback, Hospital OpenStreetMap discovery, Emergency SOS SMS composer, Local Notifications, FCM Messaging, PDF Export, Location. |
| `lib/widgets/` | Reusable UI components and dashboard cards. |

## 3. Hybrid AI Architecture

1. **Primary Cloud Route (`/api/ai/chat`)**: Authenticated requests go to the Express backend (`aiAssistantController.js`), which runs emergency red-flag triage and greeting checks before invoking the Google Gemini REST API using the server-side `GEMINI_API_KEY` (passed via `x-goog-api-key` header).
2. **Optional Direct SDK/REST Route (`gemini_service.dart`)**: Only used if a user explicitly configures a custom test key in `SharedPreferences`.
3. **Offline Clinical Fallback (`local_health_fallback_service.dart` / `getClinicalTopicGuidance`)**: Structured, non-diagnostic health education and symptom triage guidance when Gemini is unreachable or unconfigured.
4. **Safety Filter (`health_safety_filter.dart`)**: Post-processes responses to enforce disclaimers and emergency escalation cues.

## 4. Hospital Discovery Architecture

`HospitalService` executes progressive radius discovery (`5km → 10km → 20km → 50km`) with 10-minute in-memory caching and in-flight request deduplication:
1. Backend proxy (`/api/hospitals/nearby`).
2. Direct OpenStreetMap Nominatim spatial viewbox search.
3. Direct Overpass API query with multiple mirror endpoints.
4. City-name Nominatim fallback when GPS coordinates are unavailable.

## 5. Emergency SOS Flow

`EmergencyService.triggerSos()` performs:
1. Reads the user's configured emergency contacts.
2. Fetches current GPS coordinates via `LocationService` (if permitted).
3. Logs the SOS event to MongoDB Atlas via `POST /api/emergency/sos/trigger` and locally in `SharedPreferences`.
4. Opens the device SMS composer (`sms:<phone>?body=...`) pre-filled with the emergency alert and Google Maps GPS link.

> **Note:** Automatic background dispatch to emergency services (108/112/911) is **not** implemented; the user must tap Send in the SMS app or explicitly place a phone call using the one-touch dialer button.

## 6. Backend Architecture (`backend/`)

- **Runtime**: Node.js (CommonJS) with Express `^5.0.1` and Mongoose `^8.9.3`.
- **Database**: MongoDB Atlas (`medguard` database) with connection pooling, retry logic, and sanitized error logging.
- **File Storage**: MongoDB Atlas GridFS (`vault_files` and `avatars` buckets) via `storageService.js`. Health Vault files are served exclusively through authenticated `/api/health-records/:recordId/download` endpoints with strict `userId` ownership checks.
- **Security**:
  - `JWT_SECRET` required via environment variable (fails fast if missing or `< 16` chars).
  - Strict CORS allowlist supporting local dev origins, `*.onrender.com`, `*.web.app`, `*.firebaseapp.com`, and `ALLOWED_ORIGINS`.
  - Basic security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `x-powered-by` disabled).
  - `bcryptjs` password hashing.
