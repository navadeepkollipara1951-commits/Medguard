# MEDGUARD Setup Guide

## Prerequisites

- **Flutter SDK**: 3.x (Dart SDK `^3.12.2` per `pubspec.yaml`)
- **Android Studio / Xcode** (for native mobile builds)
- **Node.js**: 18+ and npm (if running the backend locally)
- **MongoDB Atlas** cluster (for backend persistence)
- **Google Gemini API Key** (optional; server-side only; offline clinical fallback works without it)

## 1. Clone the Repository

```bash
git clone https://github.com/navadeepkollipara1951-commits/MedGuard.git
cd MedGuard
```

## 2. Flutter Client Setup

```bash
flutter pub get
```

Verify static analysis and tests:

```bash
flutter analyze
flutter test
```

## 3. Running the Flutter App

By default, `lib/core/config/api_config.dart` points to the hosted Render backend:
`https://medguard-cqmw.onrender.com`

To override the backend URL (for example, when running the Node backend locally):

```bash
# Android Emulator connecting to host machine backend on port 5001
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:5001

# Web connecting to localhost backend
flutter run -d chrome --dart-define=API_BASE_URL=http://localhost:5001
```

## 4. Backend Setup (Optional Local Run)

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and fill in your credentials:

- `MONGODB_USERNAME`, `MONGODB_PASSWORD`, `MONGODB_HOST`, `DB_NAME`
- `JWT_SECRET` (minimum 16 characters; use a strong random string)
- `JWT_EXPIRES_IN` (defaults to `7d`)
- `GEMINI_API_KEY` (server-side only; never commit this file)
- `ALLOWED_ORIGINS` (optional comma-separated list of allowed web origins)

Start the server:

```bash
npm start
```

Health checks:
- `GET http://localhost:5001/api/health`
- `GET http://localhost:5001/api/health/ready`

## 5. Building Release Artifacts

```bash
# Android Release APK
flutter build apk --release

# Web Release Bundle
flutter build web --release
```

> **Security Note:** Never commit `backend/.env`, `android/key.properties`, `*.jks`, or `*.keystore` files.
