import { useState, type FormEvent } from "react";
import { Activity, BellRing, Check, ClipboardList, FlaskConical, Pause, Pill, Play, Printer, RotateCcw, Sparkles, Stethoscope, User, Users } from "lucide-react";
import { SCENARIO_DEFINITIONS } from "../../simulation/scenarioEngine";
import { generateAIInsight } from "../../simulation/aiInsightsService";
import { usePatientStore } from "../../simulation/patientStore";
import type { DashboardRole, SimulationScenarioId } from "../../simulation/types";

const ROLES: { id: DashboardRole; label: string; icon: typeof User }[] = [
  { id: "patient", label: "Patient", icon: User },
  { id: "caregiver", label: "Caregiver", icon: Users },
  { id: "doctor", label: "Doctor", icon: Stethoscope },
];

export default function RoleDashboards() {
  const {
    patients,
    activePatient,
    activeRole,
    device,
    setActiveRole,
    setActivePatientId,
    triggerScenario,
    toggleSimulation,
    setSpeedMultiplier,
    acknowledgeAlert,
    updateReminderStatus,
    addPrescription,
    resetStore,
  } = usePatientStore();

  const [sourceFilter, setSourceFilter] = useState<"all" | "virtual_wearable" | "simulated_lab">("all");
  const [rxMed, setRxMed] = useState("Sample Vitamin D3");
  const [rxDose, setRxDose] = useState("1000 IU");
  const [rxTime, setRxTime] = useState("09:00 AM");

  const insight = generateAIInsight(activePatient, activeRole);

  const handleCreateRx = (event: FormEvent) => {
    event.preventDefault();
    if (!rxMed.trim() || !rxDose.trim()) return;
    addPrescription({
      patientId: activePatient.profile.id,
      clinicianName: activePatient.profile.doctorName,
      status: "approved",
      startDate: "2026-12-06",
      endDate: "2027-01-05",
      items: [
        {
          id: `rx-item-${Date.now()}`,
          medicineName: rxMed.trim(),
          dosage: rxDose.trim(),
          route: "Oral",
          frequency: "Once daily",
          timing: rxTime.trim() || "09:00 AM",
          instructions: "Sample clinician-approved schedule (demo only).",
        },
      ],
    });
  };

  const latestHr = activePatient.vitals.find((v) => v.metric === "heart_rate");
  const latestSpo2 = activePatient.vitals.find((v) => v.metric === "spo2");
  const openAlerts = activePatient.alerts.filter((a) => a.status === "open");

  return (
    <section className="dashboards-section section-pad" id="dashboards" aria-labelledby="dashboards-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> SIMULATION PLATFORM</p>
          <h2 id="dashboards-title">One virtual device.<br /><em>Three coordinated views.</em></h2>
        </div>
        <p className="section-intro">
          Explore how simulated wearable readings and synthetic lab entries flow across Patient, Caregiver, and Doctor dashboards.
        </p>
      </div>

      <div className="sim-toolbar">
        <div className="role-switcher" role="group" aria-label="Demo role and patient switcher (not production auth)">
          <span className="sim-badge">DEMO ROLE SWITCHER (NOT PRODUCTION AUTH)</span>
          <div className="role-pills">
            {patients.map((p) => (
              <button
                key={p.profile.id}
                type="button"
                className={`scenario-chip ${activePatient.profile.id === p.profile.id ? "is-active" : ""}`}
                onClick={() => setActivePatientId(p.profile.id)}
              >
                {p.profile.name} (Sample)
              </button>
            ))}
            {ROLES.map((r) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`control-pill ${activeRole === r.id ? "is-active" : ""}`}
                  aria-pressed={activeRole === r.id}
                  onClick={() => setActiveRole(r.id)}
                >
                  <Icon size={15} /> {r.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="scenario-bar" role="group" aria-label="Scenario Studio controls">
          <button type="button" className="scenario-chip is-active" onClick={toggleSimulation}>
            {device.isRunning ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Start</>}
          </button>
          {([1, 5, 10] as const).map((spd) => (
            <button
              key={spd}
              type="button"
              className={`scenario-chip ${device.speedMultiplier === spd ? "is-active" : ""}`}
              onClick={() => setSpeedMultiplier(spd)}
            >
              {spd}x
            </button>
          ))}
          {(Object.keys(SCENARIO_DEFINITIONS) as SimulationScenarioId[]).map((id) => (
            <button
              key={id}
              type="button"
              className={`scenario-chip ${device.scenarioId === id ? "is-active" : ""}`}
              onClick={() => triggerScenario(id)}
            >
              {SCENARIO_DEFINITIONS[id].label}
            </button>
          ))}
          <button type="button" className="scenario-chip reset-chip" onClick={resetStore}>
            <RotateCcw size={13} /> Reset Demo
          </button>
          {activeRole === "doctor" && (
            <button type="button" className="scenario-chip" onClick={() => window.print()}>
              <Printer size={13} /> Print Report
            </button>
          )}
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dash-card">
          <div className="dash-card-head">
            <Activity size={17} />
            <h3>{activePatient.profile.name} · {activePatient.profile.age}y</h3>
            <span className="provenance-tag">VIRTUAL WEARABLE</span>
          </div>
          <div className="dash-metrics">
            <div>
              <small>Heart rate (Sample)</small>
              <strong>{latestHr?.value ?? 72} <span>bpm</span></strong>
            </div>
            <div>
              <small>SpO₂ (Sample)</small>
              <strong>{latestSpo2?.value ?? 98} <span>%</span></strong>
            </div>
            <div>
              <small>Battery · Signal</small>
              <strong>{device.batteryPercent}% · {device.sensorQuality}</strong>
            </div>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-head">
            <FlaskConical size={17} />
            <h3>Laboratory Results</h3>
            <span className="provenance-tag lab-tag">SIMULATED LAB</span>
          </div>
          <ul className="dash-list">
            {activePatient.labs.slice(0, 3).map((lab) => (
              <li key={lab.id}>
                <span>{lab.metric.replace("_", " ")}</span>
                <strong>{lab.value} {lab.unit}</strong>
              </li>
            ))}
          </ul>
        </div>

        <div className="dash-card">
          <div className="dash-card-head">
            <Pill size={17} />
            <h3>{activeRole === "caregiver" ? "Medication Adherence" : "Medication Schedule"}</h3>
            <span className="provenance-tag">DEMO RX</span>
          </div>
          <ul className="dash-list">
            {activePatient.reminders.slice(0, 3).map((rem) => (
              <li key={rem.id}>
                <span>{rem.medicineName} ({rem.dosage}) · {rem.scheduledTime}</span>
                {activeRole === "patient" ? (
                  <div className="rem-actions">
                    <button type="button" className="mini-action" onClick={() => updateReminderStatus(rem.id, "taken")}>Taken</button>
                    <button type="button" className="mini-action secondary" onClick={() => updateReminderStatus(rem.id, "snoozed")}>Snooze</button>
                    <button type="button" className="mini-action secondary" onClick={() => updateReminderStatus(rem.id, "missed")}>Missed</button>
                  </div>
                ) : (
                  <strong>{rem.status}</strong>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="dash-card">
          <div className="dash-card-head">
            {activeRole === "doctor" ? <ClipboardList size={17} /> : <BellRing size={17} />}
            <h3>{activeRole === "doctor" ? "Clinical Event Timeline" : `Alerts (${openAlerts.length} open)`}</h3>
            <span className="provenance-tag">DEMONSTRATION ONLY</span>
          </div>
          {activeRole !== "doctor" && activePatient.alerts.length > 0 ? (
            <ul className="dash-list">
              {activePatient.alerts.slice(0, 3).map((alert) => (
                <li key={alert.id}>
                  <span>
                    {alert.reason}
                    {alert.acknowledgement ? ` · Ack: ${alert.acknowledgement.caregiverName}` : ""}
                  </span>
                  {alert.status === "open" && activeRole === "caregiver" ? (
                    <button type="button" className="mini-action" onClick={() => acknowledgeAlert(alert.id)}>
                      <Check size={13} /> Acknowledge
                    </button>
                  ) : (
                    <strong>{alert.status}</strong>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <>
              <div className="rem-actions">
                {(["all", "virtual_wearable", "simulated_lab"] as const).map((src) => (
                  <button
                    key={src}
                    type="button"
                    className={`mini-action ${sourceFilter === src ? "" : "secondary"}`}
                    onClick={() => setSourceFilter(src)}
                  >
                    {src === "all" ? "All" : src === "virtual_wearable" ? "Wearable" : "Lab"}
                  </button>
                ))}
              </div>
              <ul className="dash-list">
                {activePatient.events
                  .filter((evt) => sourceFilter === "all" || evt.source === sourceFilter)
                  .slice(0, 4)
                  .map((evt) => (
                    <li key={evt.id}>
                      <span>{evt.title}</span>
                      <small>{evt.source}</small>
                    </li>
                  ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <div className="dashboard-grid secondary-grid">
        <div className="dash-card ai-card">
          <div className="dash-card-head">
            <Sparkles size={17} />
            <h3>AI-Assisted Summary</h3>
            <span className="provenance-tag">DEMO-GENERATED INSIGHT</span>
          </div>
          <p className="ai-summary">{insight.summary}</p>
          <ul className="dash-list">
            {insight.highlights.map((item, i) => (
              <li key={i}><span>• {item}</span></li>
            ))}
          </ul>
          <p className="ai-caution">{insight.cautionNote} (Cited records: {insight.citedRecordIds.length})</p>
        </div>

        {activeRole === "doctor" && (
          <div className="dash-card">
            <div className="dash-card-head">
              <Stethoscope size={17} />
              <h3>Doctor Sample Prescription</h3>
              <span className="provenance-tag lab-tag">DEMO / SYNTHETIC</span>
            </div>
            <form className="rx-form" onSubmit={handleCreateRx}>
              <input value={rxMed} onChange={(e) => setRxMed(e.target.value)} aria-label="Sample medicine name" placeholder="Sample medicine" />
              <input value={rxDose} onChange={(e) => setRxDose(e.target.value)} aria-label="Sample dosage" placeholder="Dosage" />
              <input value={rxTime} onChange={(e) => setRxTime(e.target.value)} aria-label="Scheduled time" placeholder="Time" />
              <button type="submit" className="mini-action">Approve sample Rx</button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
