# MediSync CareLink — Master Development Plan

## 1. Project Vision
MediSync CareLink is an accessible wearable safety companion for older adults, combining a 3D product showcase, trilingual voice-first interaction (English, Bengali, Hindi), and a consent-led caregiver alert architecture.

## 2. Roadmap Overview (18 Major Phases)

- **PHASE 1 — DEMO INTEGRITY AND SAFETY**: Make every prototype claim, sample vital, weight target, and trust statement honest and clearly labelled.
- **PHASE 2 — TRILINGUAL SPEECH RELIABILITY**: Shared `useSpeech` hook, voice registry, `voiceschanged` handling, cancellation, and honest missing-voice notices.
- **PHASE 3 — COMPLETE MULTILINGUAL INTERFACE**: Shared `LanguageContext`, full EN/BN/HI UI translation, `document.documentElement.lang`, and script typography polish.
- **PHASE 4 — CARECONSOLE LIVE DEMONSTRATION**: Rolling SVG vitals trace, countdown ring, caregiver acknowledgement state, and functional event-log updates.
- **PHASE 5 — INTERACTIVE CARE JOURNEY AND VISUAL MOTION**: Step icons, progress connector, optional autoplay, and reduced-motion-safe reveals.
- **PHASE 6 — ADVANCED THREE.JS CAMERA AND TRANSITIONS**: Unified retargetable camera controller and interruptible stage transitions.
- **PHASE 7 — THREE.JS ASSET OPTIMISATION**: Polygon/texture audit, Draco/Meshopt evaluation, idle preloading, and caching headers.
- **PHASE 8 — MOBILE AND RESPONSIVE PERFORMANCE**: Touch-action tuning, adaptive DPR, and 1440px–360px browser verification.
- **PHASE 9 — ACCESSIBILITY AND DESIGN SYSTEM**: Design tokens, WCAG 2.2 AA contrast/target-size review, keyboard navigation, and ARIA audit.
- **PHASE 10 — AUTOMATED TESTING AND RELIABILITY**: Vitest unit tests, Playwright E2E happy path, `ErrorBoundary`, WebGL fallback, and GitHub Actions CI.
- **PHASE 11 — PUBLIC DEMO DEPLOYMENT**: Production hosting, asset caching headers, slow-network testing, and launch checklist.
- **PHASE 12 — REAL PRODUCT ARCHITECTURE AND HARDWARE SPECIFICATION**: Exact ESP32/MAX30102/MPU6050/OLED/buzzer/SOS specs, BLE GATT protocol, and threat model.
- **PHASE 13 — ESP32 FIRMWARE**: Prototype firmware, signal-quality checks, and hardware testing.
- **PHASE 14 — ANDROID BLE COMPANION**: Native Kotlin/Flutter BLE companion app.
- **PHASE 15 — MEDISYNC BACKEND AND FIREBASE**: Auth, Firestore schema, role-based security rules, and consent records.
- **PHASE 16 — SMS, WHATSAPP AND ACKNOWLEDGEMENT**: Official SMS & WhatsApp Business API integration with delivery/ack tracking.
- **PHASE 17 — SIGNAL QUALITY, HISTORY AND VOICE INTERACTION**: Signal-quality states, persistent history, doctor review, and voice commands.
- **PHASE 18 — EMERGENCY WORKFLOW AND WIDER ROLLOUT**: Consent-led 112 escalation policy, ABDM sandbox research, offline kiosk sync, and security review.
