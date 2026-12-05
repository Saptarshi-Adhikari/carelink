import { Activity, BellRing, Check, ClipboardList, FlaskConical, Pill, RotateCcw, Stethoscope, User, Users } from "lucide-react";
import { SCENARIO_DEFINITIONS } from "../../simulation/scenarioEngine";
import { usePatientStore } from "../../simulation/patientStore";
import type { DashboardRole, SimulationScenarioId } from "../../simulation/types";

const ROLES: { id: DashboardRole; label: string; icon: typeof User }[] = [
  { id: "patient", label: "Patient", icon: User },
  { id: "caregiver", label: "Caregiver", icon: Users },
  { id: "doctor", label: "Doctor", icon: Stethoscope },
];

export default function RoleDashboards() {
  const {
    activePatient,
    activeRole,
    device,
    setActiveRole,
    triggerScenario,
    acknowledgeAlert,
    updateReminderStatus,
    resetStore,
  } = usePatientStore();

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
        <div className="role-switcher" role="group" aria-label="Demo role switcher (not production auth)">
          <span className="sim-badge">DEMO ROLE SWITCHER (NOT PRODUCTION AUTH)</span>
          <div className="role-pills">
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

        <div className="scenario-bar" role="group" aria-label="Virtual device scenario triggers">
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
                  <button
                    type="button"
                    className="mini-action"
                    onClick={() => updateReminderStatus(rem.id, rem.status === "taken" ? "pending" : "taken")}
                  >
                    {rem.status === "taken" ? "Taken ✓" : "Mark taken"}
                  </button>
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
                  <span>{alert.reason}</span>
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
            <ul className="dash-list">
              {activePatient.events.slice(0, 3).map((evt) => (
                <li key={evt.id}>
                  <span>{evt.title}</span>
                  <small>{evt.source}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
