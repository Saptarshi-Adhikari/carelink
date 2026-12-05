# CareLink Public Demo Launch Checklist (Simulation-Only)

## 1. Hosting & Build Settings (Vercel)
- **Framework Preset:** Vite | **Install:** `pnpm install --frozen-lockfile` | **Build:** `pnpm build` | **Output:** `dist`
- **SPA Routing & Caching:** Configured in `vercel.json`.

## 2. Simulation-Only Demo Verification
- [ ] Deploy to Vercel and verify the live HTTPS URL loads without console or 404 errors.
- [ ] Test 3D stages (`01 — WEARABLE`, `02 — DEVICE`, `03 — INSIDE`) on demo laptop and mobile browser.
- [ ] Verify virtual device scenarios, Patient/Caregiver/Doctor dashboards, simulated lab results, AI insights, sample prescriptions, medication reminders, and alert acknowledgement.
- [ ] Verify data reset/replay and confirm all synthetic/demo labels remain visible.
