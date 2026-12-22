# MEDGUARD Testing Guide

## 1. Automated Flutter Checks

Run from the repository root:

```bash
# Install dependencies
flutter pub get

# Static analysis
flutter analyze

# Full unit & widget test suite
flutter test
```

## 2. Test Coverage Overview (`test/`)

The `test/` directory includes 22 test files covering:
- AI Assistant & hybrid fallback pipeline (`ai_assistant_test.dart`, `medguard_ai_hybrid_test.dart`, `ai_intent_and_desktop_grid_test.dart`)
- API configuration (`api_config_test.dart`)
- Appointments (`appointments_test.dart`)
- BMI Calculator (`bmi_calculator_test.dart`)
- Dashboard & Web responsive layouts (`dark_dashboard_redesign_test.dart`, `web_profile_responsive_test.dart`, `web_profile_settings_and_vault_test.dart`)
- Emergency SOS (`emergency_sos_test.dart`)
- Health Vault & CRUD (`health_vault_test.dart`, `medicine_crud_notification_vault_test.dart`)
- Hospital discovery & Maps (`hospital_maps_test.dart`, `hospital_maps_repair_test.dart`)
- Notifications & Onboarding (`notification_service_enhanced_test.dart`, `splash_onboarding_notification_test.dart`)
- Prescription Scanner (`prescription_scanner_test.dart`)
- Profile & Avatar Sync (`profile_test.dart`, `profile_avatar_sync_test.dart`)
- Water Intake (`water_intake_test.dart`)
- Core widget smoke tests (`widget_test.dart`, `final_review_features_test.dart`)

## 3. Build Validation

```bash
# Android Release APK
flutter build apk --release

# Web Release Build
flutter build web --release
```

## 4. Backend Verification Scripts (`backend/scripts/`)

With Node.js 18+ and a configured `backend/.env`:

```bash
cd backend
npm test          # runs scripts/verifyWriteRead.js
npm run test:db   # runs scripts/testDatabase.js
npm run test:vault # runs scripts/verifyVaultFlow.js
```

> **Note:** Backend verification scripts require network access and valid MongoDB Atlas credentials in `backend/.env`. Live Gemini API calls require `GEMINI_API_KEY` set on the backend.
