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
  const [events, setEvents] = useState<EventItem[]>(seedEvents);

  const raiseAlert = useCallback((reason: string) => {
    const time = timeNow();
    setStatus("help");
    setAlertMessage(`${reason} · ${time}`);
    setHeartRate(108);
    setSpo2(95);
    setEvents([{ title: reason, when: `${time} · help requested`, urgent: true }, ...seedEvents]);
  }, []);

  const reset = useCallback(() => {
    setStatus("online");
    setCountdown(5);
    setHeartRate(72);
    setSpo2(98);
    setAlertMessage("None");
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
    setHeartRate(96);
    setSpo2(96);
  };

  const confirmSafe = () => {
    setStatus("online");
    setCountdown(5);
    setHeartRate(78);
    setSpo2(97);
    setAlertMessage("Resolved · confirmed safe");
    setEvents([{ title: "Suspected fall", when: `${timeNow()} · confirmed safe`, urgent: false }, ...seedEvents]);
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
            <div className="vital-card"><div className="vital-icon heart-icon"><HeartPulse size={17} /></div><strong>{heartRate}</strong><span>bpm <i>Sample</i></span><div className="vital-spark spark-heart"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div></div>
            <div className="vital-card"><div className="vital-icon oxygen-icon"><Wind size={17} /></div><strong>{spo2}<small>%</small></strong><span>SpO₂ <i>Sample estimate</i></span><div className="vital-spark spark-oxygen"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div></div>
          </div>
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
