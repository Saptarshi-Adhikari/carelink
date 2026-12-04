# ToDo

## Interactive 3D CareLink pendant explorer
- [x] Display a procedural, faceless sculptural human mannequin wearing the CareLink pendant on a curved necklace strap (`01 — WEARABLE`).
- [x] Provide a smooth cinematic camera and model transition between the wearable mannequin and assembled device (`02 — DEVICE`), including reverse navigation and `prefers-reduced-motion` support.
- [x] Integrate the three-stage explorer (`01 — WEARABLE`, `02 — DEVICE`, `03 — INSIDE`) with `Explore internal components`, `Assemble device`, `Back to wearable`, and pending sidebar component selection.
- [x] Explore the CareLink pendant in an interactive Three.js 3D viewer, with assembled and parts-breakdown modes, rotation, zoom, viewpoint controls, wireframe, and explode control.
- [x] Select pendant components from a parts list or 3D hotspots to view their names, descriptions, and illustrative-model notes.

## Complete MediSync CareLink workflow
- [x] Explain continuous ESP32-based wearable monitoring: MAX30102 heart-rate and SpO₂ estimates, MPU6050 movement/orientation, OLED and buzzer, and manual SOS input.
- [x] Explain abnormal-behaviour review against previous records, individual historical baseline, clinician-configured thresholds, and signal quality; persistent unusual readings request another measurement rather than immediately declaring an emergency.
- [x] Show patient confirmation through Bengali, Hindi, and English voice interaction, a physical SOS option, medication reminders, basic health information, and emergency commands.
- [x] Show authorised community alerts for family, registered caregivers, and doctors, including patient profile, latest available readings, event timestamp, permission-enabled location, and acknowledgement status.
- [x] Explain the BLE link from ESP32 to Android, SMS to registered contacts, WhatsApp through the official WhatsApp Business API, phone notifications, and the consent-led India 112 emergency-call workflow. Distinguish manual SOS, verified emergencies, and unconfirmed sensor anomalies; do not imply automatic dispatch.
- [x] Show caregiver acknowledgement details and secure health/event history with consent/access permissions, including authorised clinician summaries and trends.
- [x] Describe ESP32 wearable → Android companion app → authenticated MediSync backend + Firebase → parallel community dashboard, SMS/WhatsApp, and safeguarded emergency-call response channels.
- [x] Provide responsive layouts and accessible navigation, controls, readable contrast, and reduced-motion support across the site.

## Caregiver alert console demo
- [x] Use a caregiver-console demo with language selection, fall simulation and response countdown, SOS action, reset, sample vitals, alert status, and event log.
- [x] Keep all health and alert information clearly labeled as demonstration data; this is not a diagnostic or production medical service.

## Platform, trust, and rollout
- [x] Explain how device events travel across the alert flow and summarize the proposed technology stack.
- [x] Present the product’s accessibility, privacy, consent, security, and non-diagnostic trust principles.
- [x] Show the staged roadmap for expanding the prototype from home use to community, clinic, and wider deployment.
