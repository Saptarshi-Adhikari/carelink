# CareLink 3D Experience — QA Report

- **Tested Commit:** `c95193e` (plus Phase 5 DPR fix)
- **Test Date:** 2026-12-05
- **Build Result:** `pnpm build` (`tsc --noEmit && vite build`) — **PASS**
- **Diff Check:** `git diff --check` — **PASS**

## 1. Functional Test Matrix

| Test | Description | Status | Notes |
|---|---|---|---|
| A | Initial wearable stage (mannequin + strap + pendant) | NOT TESTED | Requires live browser WebGL inspection |
| B | Pendant-to-device cinematic transition | NOT TESTED | Requires live browser WebGL inspection |
| C | Device viewer (orbit, zoom, viewpoints, wireframe, auto-rotate) | NOT TESTED | Requires live browser WebGL inspection |
| D | Inside stage (ShellGhost, ExplodedParts, explode slider) | NOT TESTED | Requires live browser WebGL inspection |
| E | Component selection & info panel sync | NOT TESTED | Requires live browser WebGL inspection |
| F | Repeated stage navigation & state recovery | NOT TESTED | Requires live browser WebGL inspection |
| G | `prefers-reduced-motion` transition behavior | NOT TESTED | Requires live browser emulation |

## 2. Responsive Viewport Matrix

| Device Class | Viewport | Status |
|---|---|---|
| Desktop | 1440 × 900 | NOT TESTED |
| Laptop | 1280 × 800 | NOT TESTED |
| Small laptop | 1024 × 768 | NOT TESTED |
| Tablet portrait | 768 × 1024 | NOT TESTED |
| Large mobile | 430 × 932 | NOT TESTED |
| Standard mobile | 390 × 844 | NOT TESTED |
| Small mobile | 360 × 800 | NOT TESTED |

## 3. Static, Asset & Architecture Checks

| Check | Status | Notes |
|---|---|---|
| TypeScript & Vite production build (`pnpm build`) | PASS | 0 errors |
| `carelink-shell.bin` single-fetch caching (`loadPendantGeometry`) | PASS | Verified in `PendantViewer.tsx` |
| `MeshStandardMaterial` caching in `ExperienceTransition.tsx` | PASS | No per-frame `traverse()` |
| Canvas DPR clamping (`dpr={[1, 1.5]}`) | PASS | Avoids one-time `window.innerWidth` read |
| Fallback geometries (`FallbackPendant`, `PartStandIn`) | PASS | Present for shell and part library failures |
| Non-diagnostic & illustrative-model disclaimers | PASS | Preserved in `src/data.ts` and `PendantViewer.tsx` |

## 4. Remaining Manual Tests

1. Run `pnpm dev` (or `start.bat`) and inspect all 3 stages (`01 — WEARABLE`, `02 — DEVICE`, `03 — INSIDE`) in Chrome/Edge DevTools.
2. Verify zero console/WebGL errors and confirm `carelink-shell.bin` is fetched once in the Network tab.
3. Test all 7 responsive viewports (`1440×900` down to `360×800`) and mobile touch orbit/tap/slider interactions.
4. Test `prefers-reduced-motion: reduce` in DevTools Rendering tab.

## 5. Hardware Integration Scope
- **Physical ESP32 / BLE / Sensor Integration:** `NOT APPLICABLE — SIMULATION-ONLY SCOPE` (superseded by virtual device simulation in Phases 12–19).
