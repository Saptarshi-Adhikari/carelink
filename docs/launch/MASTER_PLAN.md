# MediSync CareLink — Master Development Plan (Simulation-First)

## 1. Project Vision
MediSync CareLink is a **simulation-first healthcare monitoring and care-coordination platform** designed around older adults. A virtual CareLink wearable generates synthetic vital readings and events and feeds three coordinated, role-based dashboards (**Patient**, **Caregiver**, and **Doctor**) backed by persistent local storage, deterministic/optional AI-assisted insights, and clinician-managed sample prescriptions.

> **Simulation & Safety Boundary:** All vitals, laboratory results, prescriptions, alerts, and notifications in this platform are **synthetic demonstration data**. No physical wearable, real patient, real clinical diagnosis, or real emergency dispatch is involved.

## 2. Completed Foundation (Phases 1–11)
- **PHASES 1–11 (DONE):** Demo integrity & safety labels, trilingual speech (`useSpeech`), `LanguageContext`, `CareConsole` live demo, interactive 8-step care journey, damped Three.js camera transitions, idle GLB preloading & caching, mobile `touch-action` & `OrbitControls` tuning, accessibility (`Escape`-to-clear, 40px touch targets), `ErrorBoundary` + GitHub Actions CI, and Vercel SPA/caching config.

## 3. Simulation-First Roadmap (Phases 12–19)

- **PHASE 12 — SIMULATION-FIRST SYSTEM ARCHITECTURE**: Virtual wearable architecture, typed patient/vital/lab/event/prescription/role schemas, data provenance (`virtual_wearable` vs `simulated_lab`), local-first persistence, AI service contract, and privacy/consent boundaries.
- **PHASE 13 — VIRTUAL CARELINK DEVICE AND SIMULATION ENGINE**: Controllable virtual device service, deterministic scenario engine (normal, elevated HR, low SpO2, suspected fall, manual SOS, missed medication, high-glucose lab), start/pause/reset/speed controls, and simulated time progression.
- **PHASE 14 — SHARED PATIENT DATA AND PERSISTENCE**: Typed repositories (`Patient`, `VitalReading`, `LaboratoryResult`, `HealthEvent`, `Prescription`, `MedicationSchedule`, `Alert`), IndexedDB/local persistence, sample seed datasets, reset/reseed, and optional future backend adapter.
- **PHASE 15 — MULTI-ROLE HEALTHCARE DASHBOARDS**: Demo role selector (explicitly labelled as demo switching, not production auth) and coordinated **Patient**, **Caregiver**, and **Doctor** dashboards sharing one underlying data store.
- **PHASE 16 — AI-ASSISTED HEALTH INTELLIGENCE**: `AIInsightsService` summarising trends, history, lab explanations, and adherence with source citations and cautious uncertainty language. **AI must never diagnose, choose medicines, or invent dosages.**
- **PHASE 17 — PRESCRIPTIONS, MEDICATION SCHEDULES AND REMINDERS**: Doctor-authored & approved sample prescriptions, patient daily reminder timeline (`taken` / `missed` / `snoozed`), caregiver adherence view, and AI explanation of approved instructions.
- **PHASE 18 — ALERTS, CARE COORDINATION AND EMERGENCY SIMULATION**: Unified alert lifecycle, caregiver acknowledgement with identity/timestamp, doctor escalation view, and `DEMONSTRATION ONLY` SMS/WhatsApp/112 workflow indicators.
- **PHASE 19 — FULL SIMULATION INTEGRATION AND LAUNCH**: End-to-end scenario verification, unit & Playwright E2E tests, responsive/accessibility/WebGL-fallback QA, documentation, and public demo deployment.

## 4. Explicit Scope Exclusions (`OUT_OF_SCOPE`)
- Physical ESP32 firmware, GPIO pinouts, real MAX30102/MPU6050/OLED/buzzer/SOS wiring, hardware procurement, BLE GATT pairing, native Android BLE bridge, real blood/glucose testing, real SMS/WhatsApp/112 dispatch, and autonomous AI prescribing.
