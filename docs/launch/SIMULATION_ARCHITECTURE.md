# CareLink Simulation-First System Architecture

## 1. Overview
CareLink runs as a **100% software-simulated healthcare platform** in the browser, with no physical hardware, BLE, or external emergency-dispatch dependencies.

## 2. Data Provenance & Safety Boundaries
- **`virtual_wearable`:** Synthetic heart rate, SpO2, motion index, suspected fall, manual SOS, battery, and sensor quality.
- **`simulated_lab`:** Synthetic fasting glucose, HbA1c, blood pressure, and weight. Never attributed to the MAX30102 optical sensor.
- **AI Guardrails:** `AIInsight` summaries cite `citedRecordIds` and include a `cautionNote`; AI never diagnoses, selects medicines, or invents dosages.
- **Prescriptions:** Authored and approved exclusively in the **Doctor** role (`Prescription.status = "approved"`), displayed as daily reminders in **Patient**, and tracked for adherence in **Caregiver**.
