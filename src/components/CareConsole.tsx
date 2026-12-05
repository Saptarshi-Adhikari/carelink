import { useCallback, useEffect, useState } from "react";
import { Activity, ArrowRight, BellRing, Check, Clock3, HeartPulse, RotateCcw, ShieldAlert, Sparkles, Wind } from "lucide-react";
import { fallPrompt, idlePrompt, okLabel, type Language } from "../data";

type EventItem = { title: string; when: string; urgent: boolean };
type ConsoleStatus = "online" | "suspected" | "help";

const seedEvents: EventItem[] = [
  { title: "Suspected fall", when: "2:14 PM · confirmed safe", urgent: false },
  { title: "Medication reminder", when: "10:00 AM", urgent: false },
];
const languageLabels: Record<Language, string> = { en: "EN", bn: "বাংলা", hi: "हिन्दी" };

function timeNow() {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(new Date());
}

export default function CareConsole() {
  const [language, setLanguage] = useState<Language>("en");
  const [status, setStatus] = useState<ConsoleStatus>("online");
  const [countdown, setCountdown] = useState(5);
  const [heartRate, setHeartRate] = useState(72);
  const [spo2, setSpo2] = useState(98);
  const [alertMessage, setAlertMessage] = useState("None");
  const [acknowledgedBy, setAcknowledgedBy] = useState<string | null>(null);
  const [hrHistory, setHrHistory] = useState<number[]>([70, 72, 71, 73, 72, 74, 72]);
  const [spo2History, setSpo2History] = useState<number[]>([98, 98, 97, 98, 98, 99, 98]);
  const [events, setEvents] = useState<EventItem[]>(seedEvents);

  const raiseAlert = useCallback((reason: string) => {
    const time = timeNow();
    setStatus("help");
    setAcknowledgedBy(null);
    setAlertMessage(`${reason} · ${time}`);
    setHeartRate(108);
    setSpo2(95);
    setHrHistory((prev) => [...prev.slice(-6), 108]);
    setSpo2History((prev) => [...prev.slice(-6), 95]);
    setEvents((prev) => [{ title: reason, when: `${time} · demo alert`, urgent: true }, ...prev.slice(0, 5)]);
  }, []);

  const acknowledgeAlert = useCallback(() => {
    const time = timeNow();
    const caregiver = "Meera Das (Demo Caregiver)";
    setAcknowledgedBy(`${caregiver} · ${time}`);
    setAlertMessage(`Acknowledged by ${caregiver} · ${time}`);
    setEvents((prev) => [{ title: `Acknowledged · ${caregiver}`, when: `${time} · demo ack`, urgent: false }, ...prev.slice(0, 5)]);
  }, []);

  const reset = useCallback(() => {
    setStatus("online");
    setCountdown(5);
    setHeartRate(72);
    setSpo2(98);
    setAcknowledgedBy(null);
    setAlertMessage("None");
    setHrHistory([70, 72, 71, 73, 72, 74, 72]);
    setSpo2History([98, 98, 97, 98, 98, 99, 98]);
    setEvents(seedEvents);
  }, []);

  useEffect(() => {
    if (status !== "suspected") return undefined;
    if (countdown <= 0) {
      raiseAlert("Fall suspected, no response");
      return undefined;
    }
    const timeout = window.setTimeout(() => setCountdown((value) => value - 1), 1000);
    return () => window.clearTimeout(timeout);
  }, [countdown, raiseAlert, status]);

  const startFall = () => {
    if (status === "suspected") return;
    setStatus("suspected");
    setCountdown(5);
    setAcknowledgedBy(null);
    setHeartRate(96);
    setSpo2(96);
    setHrHistory((prev) => [...prev.slice(-6), 96]);
    setSpo2History((prev) => [...prev.slice(-6), 96]);
  };

  const confirmSafe = () => {
    setStatus("online");
    setCountdown(5);
    setAcknowledgedBy(null);
    setHeartRate(78);
    setSpo2(97);
    setHrHistory((prev) => [...prev.slice(-6), 78]);
    setSpo2History((prev) => [...prev.slice(-6), 97]);
    setAlertMessage("Resolved · confirmed safe");
    setEvents((prev) => [{ title: "Suspected fall", when: `${timeNow()} · confirmed safe`, urgent: false }, ...prev.slice(0, 5)]);
  };

  const topPrompt = status === "suspected" ? `${fallPrompt[language]} (${countdown})` : status === "help" ? "Help is on the way." : idlePrompt[language];

  return (
    <section className="console-section" id="console" aria-labelledby="console-title">
      <div className="section-heading console-heading">
        <div>
          <p className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> A connected circle of care</p>
          <h2 id="console-title">One moment.<br /><em>Everyone in sync.</em></h2>
        </div>
        <p className="section-intro">Try the alert path with Radha’s sample profile. One demonstration event, three views of the same moment.</p>
      </div>

      <div className="demo-strip"><span className="demo-indicator" /><span>DEMO MODE</span><p>Sample data only · No messages, calls, or medical records are sent</p></div>

      <div className="console-grid">
        <div className="console-pane patient-pane">
          <div className="pane-head"><span className="pane-index">01</span><h3>Patient</h3><span className="pane-role">ON DEVICE</span></div>
          <div className="language-picker" role="group" aria-label="Choose patient prompt language">
            {(Object.keys(languageLabels) as Language[]).map((code) => <button key={code} onClick={() => setLanguage(code)} aria-pressed={language === code}>{languageLabels[code]}</button>)}
          </div>
          <div className={`device-screen ${status === "help" ? "screen-alert" : ""}`} aria-live="polite">
            <div className="screen-top"><span><span className="screen-dot" /> CARELINK</span><span><Activity size={14} /> CONNECTED</span></div>
            <p className="screen-prompt">{topPrompt}</p>
            {status === "suspected" && (
              <div className={`countdown-ring ${countdown <= 2 ? "is-urgent" : ""}`} aria-label={`Response countdown ${countdown} seconds`}>
                <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">
                  <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="94.2" strokeDashoffset={94.2 * (1 - countdown / 5)} strokeLinecap="round" transform="rotate(-90 18 18)" />
                </svg>
                <span>{countdown}s</span>
              </div>
            )}
            <div className="device-buttons">
              {status === "suspected" ? <>
                <button className="safe-button" onClick={confirmSafe}><Check size={18} /> {okLabel[language]}</button>
                <button className="sos-button compact" onClick={() => raiseAlert("SOS pressed")}><BellRing size={17} /> SOS</button>
              </> : status === "help" ? <span className="screen-confirm"><Check size={16} /> CAREGIVER NOTIFIED · DEMO</span> : <button className="sos-button" onClick={() => raiseAlert("SOS pressed")}><BellRing size={18} /> SOS <span>Press for help</span></button>}
            </div>
          </div>
          <div className="patient-actions"><button className="action-dark" onClick={startFall} disabled={status === "suspected"}><ShieldAlert size={16} /> Simulate a fall</button><button className="action-reset" onClick={reset} aria-label="Reset the demo"><RotateCcw size={15} /> Reset</button></div>
          <p className="sample-note">This simulator is illustrative only; it does not place emergency calls.</p>
        </div>

        <div className="console-pane caregiver-pane">
          <div className="pane-head"><span className="pane-index">02</span><h3>Caregiver</h3><span className={`status-badge ${status === "help" ? "status-urgent" : ""}`}><span /> {status === "online" ? "Online" : status === "suspected" ? "Check-in" : "Needs help"}</span></div>
          <div className="caregiver-card"><div className="avatar">RD</div><div><strong>Radha Das</strong><span>72 years · Care profile</span></div><span className="profile-tag">JV—1043</span></div>
          <div className="vitals-grid" aria-label="Illustrative sample vital readings">
            <div className="vital-card">
              <div className="vital-icon heart-icon"><HeartPulse size={17} /></div>
              <strong>{heartRate}</strong><span>bpm <i>Sample</i></span>
              <svg className="vital-trace" viewBox="0 0 84 24" aria-hidden="true">
                <polyline fill="none" stroke="#df6657" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={hrHistory.map((v, i) => `${i * 14},${22 - ((v - 60) / 55) * 18}`).join(" ")} />
              </svg>
            </div>
            <div className="vital-card">
              <div className="vital-icon oxygen-icon"><Wind size={17} /></div>
              <strong>{spo2}<small>%</small></strong><span>SpO₂ <i>Sample estimate</i></span>
              <svg className="vital-trace" viewBox="0 0 84 24" aria-hidden="true">
                <polyline fill="none" stroke="#366f68" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={spo2History.map((v, i) => `${i * 14},${22 - ((v - 92) / 8) * 18}`).join(" ")} />
              </svg>
            </div>
          </div>
          {status === "help" && (
            <div className="ack-bar">
              {acknowledgedBy ? (
                <span className="ack-done"><Check size={14} /> {acknowledgedBy}</span>
              ) : (
                <button type="button" className="ack-btn" onClick={acknowledgeAlert}><Check size={14} /> Acknowledge alert (Demo)</button>
              )}
              <div className="demo-channels" aria-label="Simulated notification channels (demonstration only)">
                <span>DEMONSTRATION ONLY:</span>
                <small>Dashboard</small>
                <small>SMS</small>
                <small>WhatsApp</small>
                <small>112 Consent Gate</small>
              </div>
            </div>
          )}
          <div className="dose-row"><span><Sparkles size={14} /> Weekly medication reminders</span><strong>80%</strong><div className="dose-track"><span /></div></div>
          <div className="event-list">
            <div className="event-heading"><span>RECENT ACTIVITY</span><span>JUST NOW</span></div>
            {events.map((item, index) => <div className={`event-item ${item.urgent ? "event-urgent" : ""}`} key={`${item.title}-${index}`}><span className="event-marker">{item.urgent ? <BellRing size={13} /> : <Clock3 size={13} />}</span><div><strong>{item.title}</strong><small>{item.when}</small></div><ArrowRight size={15} className="event-arrow" /></div>)}
          </div>
        </div>

        <div className="console-pane clinician-pane">
          <div className="pane-head"><span className="pane-index">03</span><h3>Doctor / ER</h3><span className="pane-role">CARE SUMMARY</span></div>
          <div className="clinician-intro"><div className="clinician-mark"><Activity size={18} /></div><div><strong>Radha Das</strong><span>CareLink patient summary</span></div></div>
          <div className="clinical-list">
            <div><span>CONDITIONS</span><p>Hypertension<br />Type 2 diabetes</p></div>
            <div><span>LATEST VITALS</span><p>HR {heartRate} bpm<br />SpO₂ {spo2}% · estimated</p></div>
            <div><span>MEDICATIONS</span><p>5 active medications</p></div>
            <div><span>ALERT STATUS</span><p className={status === "help" ? "clinical-alert" : ""}>{alertMessage}</p></div>
          </div>
          <div className="clinical-footer"><span><ShieldAlert size={15} /> Demo record</span><button onClick={reset}>Reset example</button></div>
        </div>
      </div>
      <p className="console-disclaimer">Demonstration data only. Sensors are prototype-level and non-diagnostic. CareLink explains records; it does not diagnose, and this demo does not contact emergency services.</p>
    </section>
  );
}
