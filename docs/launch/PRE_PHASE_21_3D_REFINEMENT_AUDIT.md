# Pre-Phase 21: 3D Product Experience Refinement Audit

- **Baseline Commit:** `d187c60` (`main`)
- **Date:** 2026-12-06

## Root Causes & Fixes
1. **Pulse Sensor Position (`partAssetRegistry.ts`):** `esp32_max` (`CareLink_ESP32_MAX30102_Assembly.glb`) was centered at `[0, 0, 0]`, sitting slightly below/away from the black rear contact region on `casing_back_white.glb`. Adjusted `assembledPosition` to `[0, 0.06, -0.025]` and `explodedPosition` to `[0, 0.06, 0.12]`.
2. **ESP32 + Pulse Sensor Grouping (`PendantViewer.tsx`):** `esp32` and `max` already shared `CareLink_ESP32_MAX30102_Assembly.glb`, but sidebar selection only highlighted one row. Added grouped selection (`["esp32", "max"]`) so clicking either highlights both in the sidebar and the combined GLB.
3. **Necklace Rope Polish (`wearableConfig.ts`, `NecklaceStrap.tsx`):** Refined `rope.radius` (`0.0095`), `rope.clearance` (`0.011`), `TUBULAR_SEGMENTS` (`160`), and `RADIAL_SEGMENTS` (`16`) for a smoother, closer-fitting cord.
4. **Floating `+` Hotspots (`src/styles.css`):** Reduced `.model-hotspot` by ~30% from `28px` (`17px` icon) to `20px` (`13px` icon), and `18px` on mobile.

## Visual & Responsive Testing
- **Live Browser / Screenshot / Responsive (`1440×900`, `1366×768`, `768×1024`, `390×844`):** `NOT_TESTED` in this terminal-only session.
