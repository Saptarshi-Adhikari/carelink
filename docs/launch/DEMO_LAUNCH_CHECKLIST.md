# CareLink Public Demo Launch Checklist

## 1. Hosting & Build Settings (Vercel)
- **Framework Preset:** Vite
- **Install Command:** `pnpm install --frozen-lockfile`
- **Build Command:** `pnpm build`
- **Output Directory:** `dist`
- **SPA Routing & Caching:** Configured in `vercel.json` (`/models/*` immutable 1-year cache + `/` fallback).

## 2. Model & Asset Credits
- **CareLink Pendant Scan & Hardware GLBs:** `public/models/carelink-shell.bin`, `carelink-texture.jpg`, and the 10 hardware GLBs (`casing_front_white.glb`, `casing_back_white.glb`, `casing_clear.glb`, `oled_display.glb`, `CareLink_ESP32_MAX30102_Assembly.glb`, `CareLink_MPU6050_Breakout.glb`, `CareLink_Buzzer.glb`, `CareLink_LiPo_Battery_3V7_320mAh.glb`, `CareLink_SOS_Button.glb`, `usb_c_board.glb`).
- **Procedural Mannequin & Necklace:** Generated in-browser via Three.js (`ProceduralMannequin.tsx`, `NecklaceStrap.tsx`).

## 3. Manual Pre-Demo Verification
- [ ] Deploy to Vercel and verify the live HTTPS URL loads without console or 404 errors.
- [ ] Test all 3 stages (`01 — WEARABLE`, `02 — DEVICE`, `03 — INSIDE`) on the demo laptop and one real mobile device.
- [ ] Verify Bengali/Hindi/English `speechSynthesis` voice availability on the demo laptop.
