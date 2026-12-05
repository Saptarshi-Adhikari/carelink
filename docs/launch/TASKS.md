# CareLink Execution Task Ledger

## Current Execution State

- **Current Phase:** 12 — Real Product Architecture and Hardware Specification (Hardware/Credentials Blocked)
- **Current Subphase:** 12.1
- **Last Completed Phase:** Phase 11 — Public Demo Deployment
- **Next Action:** Provide hardware specs / Vercel deployment confirmation before Phase 12
- **Overall Status:** IN_PROGRESS

## Phase 1 — Demo Integrity and Safety

- [x] `TASK-1.1` Audit all hard-coded readings (`App.tsx`, `CareConsole.tsx`). | Priority: P0 | Status: `DONE`
- [x] `TASK-1.2` Add visible `SAMPLE` labels to hero BPM and CareConsole BPM/SpO2 cards. | Priority: P0 | Status: `DONE`
- [x] `TASK-1.3` Clearly label CareConsole readings as demonstration data. | Priority: P0 | Status: `DONE`
- [x] `TASK-1.4` Qualify the `55g` product-weight claim as an indicative target. | Priority: P0 | Status: `DONE`
- [x] `TASK-1.5` Audit Trust section audit-log and token claims. | Priority: P0 | Status: `DONE`
- [x] `TASK-1.6` Put non-implemented Trust/workflow features into future/planned tense. | Priority: P0 | Status: `DONE`
- [x] `TASK-1.7` Ensure no UI implies an SMS or WhatsApp message was actually sent. | Priority: P0 | Status: `DONE`
- [x] `TASK-1.8` Ensure no UI implies 112 was actually contacted. | Priority: P0 | Status: `DONE`
- [x] `TASK-1.9` Preserve non-diagnostic and prototype disclaimers. | Priority: P0 | Status: `DONE`
- [x] `TASK-1.10` Correct `TODO.md` task verbs and statuses. | Priority: P1 | Status: `DONE`
- [x] `TASK-1.11` Create `README.md` with setup instructions and accurate prototype status. | Priority: P1 | Status: `DONE`

## Phase 2 — Trilingual Speech Reliability

- [x] `TASK-2.1` Audit existing `speechSynthesis` code (`App.tsx`). | Priority: P0 | Status: `DONE`
- [x] `TASK-2.2` Create `src/hooks/useSpeech.ts` with language voice registry. | Priority: P0 | Status: `DONE`
- [x] `TASK-2.3` Load voices using `getVoices()` and `voiceschanged`. | Priority: P0 | Status: `DONE`
- [x] `TASK-2.4` Select matching language voice, rate (`0.94`), and speaking/error states. | Priority: P0 | Status: `DONE`
- [x] `TASK-2.5` Cancel speech on language change, step change, and unmount. | Priority: P0 | Status: `DONE`
- [x] `TASK-2.6` Show honest missing-voice notice when native BN/HI/EN voice is unavailable. | Priority: P0 | Status: `DONE`
- [x] `TASK-2.7` Integrate `useSpeech` into `CareSection` in `src/App.tsx`. | Priority: P0 | Status: `DONE`

## Phase 3 — Complete Multilingual Interface

- [x] `TASK-3.1` Create `src/context/LanguageContext.tsx` with EN/BN/HI glossary. | Priority: P0 | Status: `DONE`
- [x] `TASK-3.2` Persist language preference in `localStorage` and initialize from `navigator.language`. | Priority: P0 | Status: `DONE`
- [x] `TASK-3.3` Set `document.documentElement.lang` on language change. | Priority: P0 | Status: `DONE`
- [x] `TASK-3.4` Connect `App.tsx` (`CareSection`) and `PendantViewer.tsx` stage labels to `useLanguage()`. | Priority: P0 | Status: `DONE`
- [x] `TASK-3.5` Add locale-aware `formatTime()` helper (`en-IN` / `bn-IN` / `hi-IN`). | Priority: P1 | Status: `DONE`

## Phase 4 — CareConsole Live Demonstration

- [x] `TASK-4.1` Replace static sparkline bars with rolling SVG vitals trace (`hrHistory`, `spo2History`). | Priority: P0 | Status: `DONE`
- [x] `TASK-4.2` Add visible response countdown ring with urgency styling. | Priority: P0 | Status: `DONE`
- [x] `TASK-4.3` Add caregiver acknowledgement action (`acknowledgeAlert`) recording demo caregiver & timestamp. | Priority: P0 | Status: `DONE`
- [x] `TASK-4.4` Add simulated notification channel indicators (`DEMONSTRATION ONLY`). | Priority: P0 | Status: `DONE`
- [x] `TASK-4.5` Fix event-log state updates using functional updates to preserve history. | Priority: P0 | Status: `DONE`

## Phase 5 — Interactive Care Journey and Visual Motion

- [x] `TASK-5.1` Assign unique `lucide-react` icons to all 8 care journey steps. | Priority: P0 | Status: `DONE`
- [x] `TASK-5.2` Add `Step n of 8` indicator and progress connector bar. | Priority: P0 | Status: `DONE`
- [x] `TASK-5.3` Add optional autoplay/pause toggle that pauses on manual click or `prefers-reduced-motion`. | Priority: P1 | Status: `DONE`

## Phase 6 — Advanced Three.js Camera and Transitions

- [x] `TASK-6.1` Create shared `src/hooks/useReducedMotion.ts` hook. | Priority: P0 | Status: `DONE`
- [x] `TASK-6.2` Replace instant `StageControls` camera snaps with damped `useFrame` interpolation. | Priority: P0 | Status: `DONE`
- [x] `TASK-6.3` Wire `useReducedMotion()` into `ExperienceTransition`, `PartsTransition`, and `StageControls`. | Priority: P0 | Status: `DONE`

## Phase 7 — Three.js Asset Optimisation

- [x] `TASK-7.1` Audit all GLB & binary asset sizes (`public/models/`). | Priority: P0 | Status: `DONE`
- [x] `TASK-7.2` Add idle-time preloading of Inside-stage GLB assets (`useGLTF.preload`) when entering `device` stage. | Priority: P0 | Status: `DONE`
- [x] `TASK-7.3` Configure long-lived immutable `Cache-Control` headers for `/models/*` in `vercel.json`. | Priority: P1 | Status: `DONE`

## Phase 8 — Mobile and Responsive Performance

- [x] `TASK-8.1` Disable unwanted camera panning (`enablePan={false}`) and clamp polar angle (`0.12π–0.88π`) in `OrbitControls`. | Priority: P0 | Status: `DONE`
- [x] `TASK-8.2` Set `touch-action: none` on `.viewer-stage canvas` to prevent page-scroll conflicts during 3D gestures. | Priority: P0 | Status: `DONE`

## Phase 9 — Accessibility and Design System

- [x] `TASK-9.1` Add `Escape`-to-clear selection in `PendantViewer.tsx`. | Priority: P0 | Status: `DONE`
- [x] `TASK-9.2` Enforce `min-height: 40px` touch targets and `focus-visible` outlines on interactive controls. | Priority: P0 | Status: `DONE`

## Phase 10 — Automated Testing and Reliability

- [x] `TASK-10.1` Create `src/components/ErrorBoundary.tsx` with a designed WebGL-unavailable fallback. | Priority: P0 | Status: `DONE`
- [x] `TASK-10.2` Wrap `PendantViewer` and `HeroPendantModel` in `ErrorBoundary` in `src/App.tsx`. | Priority: P0 | Status: `DONE`
- [x] `TASK-10.3` Add `.github/workflows/ci.yml` running `pnpm install --frozen-lockfile` and `pnpm build`. | Priority: P0 | Status: `DONE`

## Phase 11 — Public Demo Deployment

- [x] `TASK-11.1` Configure SPA routing rewrite and `/models/*` caching in `vercel.json`. | Priority: P0 | Status: `DONE`
- [x] `TASK-11.2` Create `docs/launch/DEMO_LAUNCH_CHECKLIST.md` with build settings & asset credits. | Priority: P0 | Status: `DONE`
- [ ] `TASK-11.3` Verify live public Vercel URL, demo laptop, and real mobile device. | Priority: P0 | Status: `NOT_TESTED` (Requires Vercel account deployment & physical devices)

## Upcoming Phases
- **Phase 12–18:** Hardware, Android BLE, Firebase, SMS/WhatsApp, and 112 escalation (`BLOCKED` pending physical hardware specs & provider credentials)
- **Phase 4–18:** Planned in `MASTER_PLAN.md` (`NOT_STARTED`)
