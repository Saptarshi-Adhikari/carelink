# CareLink Repository Audit

- **Audit Date:** 2026-12-05
- **Branch:** `main`
- **Verified Commit:** `f609223` (`fix: calibrate CareLink assembly and add component focus mode`)
- **Remote:** `origin` (`https://github.com/Saptarshi-Adhikari/carelink.git`, OpenSSL HTTPS with SSL verification enabled)

## 1. Repository Structure & Stack
- **Frontend:** React 19, Vite 7, TypeScript 5.9, Three.js 0.180, React Three Fiber 9, `@react-three/drei` 10, Motion 12, `lucide-react`, `pnpm`.
- **Key Files:** `src/App.tsx`, `src/data.ts`, `src/styles.css`, `src/components/HeroPendant.tsx`, `src/components/CareConsole.tsx`, `src/components/PendantViewer.tsx`, `src/components/wearable/*`, `public/models/*`, `docs/3d-experience-qa.md`, `TODO.md`.
- **Missing:** No `README.md`, no automated unit/E2E test suite (`vitest`/`playwright`), no backend/firmware/Android source code in this repository.

## 2. Functional Inventory
| Feature | Status | Notes |
|---|---|---|
| Landing page & 8-step care journey | VERIFIED | `src/App.tsx`, `src/data.ts` |
| 3D Wearable Mannequin + Verlet Necklace | VERIFIED | `WearableRig.tsx`, `ProceduralMannequin.tsx`, `NecklaceStrap.tsx`, `useNecklacePhysics.ts` |
| 3-Stage 3D Explorer (`wearable` / `device` / `parts`) | VERIFIED | `PendantViewer.tsx`, `ExperienceTransition.tsx`, `PartsTransition.tsx` |
| Real GLB Internal Components + Focus Opacity | VERIFIED | 10 GLB files in `public/models/`, `partAssetRegistry.ts`, `GLBPart.tsx` |
| CareConsole Interactive Demo | DEMO ONLY | Simulated vitals, fall/SOS countdown, event log |
| Trilingual Speech (`speechSynthesis`) | PARTIAL | Uses browser `speechSynthesis`; lacks shared hook & missing-voice notice |
| Backend / Firebase / SMS / WhatsApp / 112 | MISSING | Architecture & UI copy only; no live integration |

## 3. Safety & Honesty Findings (Phase 1 Target)
- `src/App.tsx` line 131: Hero pendant display shows `72 bpm` without an explicit `SAMPLE` label.
- `src/App.tsx` line 138: `55g · LIGHTWEIGHT BY DESIGN` is an unsourced weight claim; must be qualified as an indicative target.
- `src/App.tsx` line 242: `"with each access request recorded in an audit log"` is written in present tense despite no backend audit log existing yet.
- `src/components/CareConsole.tsx` lines 110–111: Static `heartRate` and `spo2` cards lack explicit `SAMPLE` / `DEMO` badges.
- `README.md` is missing.
