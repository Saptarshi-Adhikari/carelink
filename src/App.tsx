import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import {
  Accessibility,
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BatteryFull,
  Bluetooth,
  Check,
  ChevronRight,
  CircleHelp,
  Cpu,
  Heart,
  HeartPulse,
  LockKeyhole,
  Menu,
  Mic2,
  Radio,
  ShieldCheck,
  Sparkles,
  Wifi,
  X,
  Volume2,
  Zap,
} from "lucide-react";
import CareConsole from "./components/CareConsole";
const PendantViewer = lazy(() => import("./components/PendantViewer"));
const HeroPendantModel = lazy(() => import("./components/HeroPendant"));
import { careSteps, type Language } from "./data";

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.16 },
  transition: { duration: 0.58, ease: [0.22, 1, 0.36, 1] as const },
};

function DeferredPendantViewer() {
  const [nearViewer, setNearViewer] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = mountRef.current;
    if (!target || !("IntersectionObserver" in window)) {
      setNearViewer(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearViewer(true);
        observer.disconnect();
      }
    }, { rootMargin: "680px 0px 680px 0px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const placeholder = (
    <section className="explorer-placeholder" id="explore" aria-busy="true" aria-label="Loading the CareLink 3D explorer">
      <span className="loader-ring" />
      <div><p className="eyebrow"><span className="eyebrow-dot" /> A CLOSER LOOK</p><h2>Preparing the<br /><em>CareLink explorer.</em></h2><p>The interactive 3D model will be ready as you scroll.</p></div>
      <span className="placeholder-mark"><Activity size={20} /></span>
    </section>
  );

  return <div ref={mountRef} className="explorer-deferred">{nearViewer ? <Suspense fallback={placeholder}><PendantViewer /></Suspense> : placeholder}</div>;
}

function Wordmark() {
  return (
    <a href="#top" className="wordmark" aria-label="MediSync CareLink, home">
      <span className="wordmark-symbol"><HeartPulse size={19} strokeWidth={2.2} /></span>
      <span className="wordmark-name">MediSync<span>CareLink</span></span>
    </a>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  const links = [
    ["The need", "#need"],
    ["How it works", "#care"],
    ["Live demo", "#console"],
    ["Trust", "#trust"],
  ];
  return (
    <header className="site-header" id="top">
      <div className="header-inner">
        <Wordmark />
        <nav className={menuOpen ? "main-nav nav-open" : "main-nav"} aria-label="Main navigation">
          {links.map(([label, href]) => <a href={href} key={href} onClick={close}>{label}</a>)}
          <a href="#explore" className="nav-cta" onClick={close}>Meet the pendant <ArrowUpRight size={15} /></a>
        </nav>
        <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}

function Hero() {
  const [heroModelReady, setHeroModelReady] = useState(false);
  const markHeroModelReady = useCallback(() => setHeroModelReady(true), []);

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="hero-inner">
        <motion.div className="hero-copy" {...reveal}>
          <p className="eyebrow"><span className="eyebrow-dot" /> CARE, CLOSER THAN EVER</p>
          <h1 id="hero-title">Care within<br /><em>reach.</em></h1>
          <p className="hero-lede">A little pendant with a big purpose—helping older adults and people with disabilities feel safer, heard, and connected to the people who care.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#explore">Explore the pendant <ArrowRight size={17} /></a>
            <a className="button button-link" href="#care">See how it works <ArrowDown size={15} /></a>
          </div>
          <div className="hero-proof"><span className="proof-avatars"><i>R</i><i>A</i><i>+</i></span><span>For the ones we care about.<br /><strong>And the ones who care for them.</strong></span></div>
        </motion.div>

        <motion.div className={`hero-art ${heroModelReady ? "has-hero-model" : ""}`} {...reveal} transition={{ ...reveal.transition, delay: 0.12 }} aria-label="CareLink pendant concept illustration">
          <div className="art-orbit art-orbit-one" /><div className="art-orbit art-orbit-two" />
          <div className="hero-art-header"><span><span className="hero-live-dot" /> CARELINK · CONCEPT 01</span><span>MADE FOR EVERYDAY CARE</span></div>
          <div className="art-sparkle sparkle-one">✳</div><div className="art-sparkle sparkle-two">✳</div>
          <div className="lanyard-loop"><span /></div>
          <div className="hero-model-canvas" aria-hidden="true"><Suspense fallback={null}><HeroPendantModel onReady={markHeroModelReady} /></Suspense></div>
          <div className="hero-pendant">
            <div className="pendant-screw screw-one" /><div className="pendant-screw screw-two" />
            <div className="pendant-display"><span>CARELINK</span><div className="display-pulse"><HeartPulse size={23} /></div><b>72 <small>bpm</small></b><i>Tap to check in</i></div>
            <div className="pendant-button-ring"><div className="pendant-button"><span>HELP</span></div></div>
            <div className="pendant-speaker"><i /><i /><i /><i /><i /></div>
            <div className="pendant-brandmark">m</div>
          </div>
          <div className="art-caption art-caption-top"><span className="caption-cross"><Accessibility size={15} /></span><span>VOICE FIRST<br /><strong>Made to be simple.</strong></span></div>
          <div className="art-caption art-caption-bottom"><span className="caption-pulse"><Activity size={15} /></span><span>MANUAL SOS<br /><strong>Always within reach.</strong></span></div>
          <div className="art-metric"><strong>55<span>g</span></strong><small>LIGHTWEIGHT<br />BY DESIGN</small></div>
          <div className="art-base-line" />
        </motion.div>
      </div>
      <div className="hero-footer"><span>DESIGNED FOR DIGNITY</span><span>BUILT FOR EVERYDAY LIFE</span><span>PROTOTYPE · NOT A MEDICAL DEVICE</span></div>
    </section>
  );
}

function NeedSection() {
  const stats = [
    { number: "149M", label: "people aged 60+ in India", source: "UNFPA India Ageing Report, 2023" },
    { number: "2.68Cr", label: "persons with disabilities", source: "Census of India, 2011" },
    { number: "3 in 10", label: "older adults live alone", source: "LASI Wave 1, 2020" },
    { number: "3.2M", label: "older adults in West Bengal", source: "UNFPA India Ageing Report, 2023" },
  ];
  return (
    <section className="need-section section-pad" id="need" aria-labelledby="need-title">
      <motion.div className="need-intro" {...reveal}>
        <p className="eyebrow"><span className="eyebrow-dot" /> THE REASON WE STARTED</p>
        <h2 id="need-title">When help feels<br />a little <em>too far away.</em></h2>
        <p className="section-intro">A fall at home. A phone left in another room. A question nobody can answer fast enough. For too many families, the distance between needing help and finding it is still too long.</p>
        <div className="gap-pills"><span>Hard to reach a phone</span><span>Small text, unfamiliar apps</span><span>Medical history on paper</span><span>Help can arrive too late</span></div>
      </motion.div>
      <motion.div className="stat-grid" {...reveal}>
        {stats.map((stat, index) => <div className="stat-card" key={stat.number}><span className="stat-index">0{index + 1} / INDIA</span><strong>{stat.number}</strong><p>{stat.label}</p><small>{stat.source}</small></div>)}
      </motion.div>
      <p className="source-note">Sources are shown with the year cited in the CareLink concept. Figures are not real-time estimates.</p>
    </section>
  );
}

function CareSection() {
  const [stepIndex, setStepIndex] = useState(0);
  const [language, setLanguage] = useState<Language>("en");
  const step = careSteps[stepIndex];
  const langNames: Record<Language, string> = { en: "English", bn: "বাংলা", hi: "हिन्दी" };
  const speak = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(step.voice[language]);
    utterance.lang = language === "bn" ? "bn-IN" : language === "hi" ? "hi-IN" : "en-IN";
    window.speechSynthesis.speak(utterance);
  };
  return (
    <section className="care-section section-pad" id="care" aria-labelledby="care-title">
      <div className="care-heading">
        <motion.div {...reveal}>
          <p className="eyebrow"><span className="eyebrow-dot" /> THE CARELINK PROMISE</p>
          <h2 id="care-title">Four small steps.<br /><em>A more connected day.</em></h2>
        </motion.div>
        <motion.p className="section-intro" {...reveal}>CareLink is built around a human rhythm—not another screen to manage. Choose a step to see how it can support the person wearing it.</motion.p>
      </div>
      <div className="care-flow">
        <div className="care-step-nav" role="tablist" aria-label="CARE flow steps">
          {careSteps.map((item, index) => <button key={item.title} role="tab" id={`care-tab-${index}`} aria-controls="care-panel" aria-selected={stepIndex === index} onClick={() => setStepIndex(index)} className={stepIndex === index ? "care-step-button selected" : "care-step-button"}><span className="step-count">0{index + 1}</span><strong>{item.title}</strong><ChevronRight size={18} className="step-chevron" /></button>)}
        </div>
        <motion.div className="care-step-panel" key={stepIndex} role="tabpanel" id="care-panel" aria-labelledby={`care-tab-${stepIndex}`} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.32 }}>
          <div className="step-illustration" aria-hidden="true"><div className={`step-orb step-orb-${stepIndex}`}><span>{stepIndex === 0 ? <Activity size={27} /> : stepIndex === 1 ? <CircleHelp size={27} /> : stepIndex === 2 ? <Heart size={27} /> : <AudioLines size={27} />}</span><i className="orb-ring ring-a" /><i className="orb-ring ring-b" /><i className="orb-dot dot-a" /><i className="orb-dot dot-b" /></div><span className="illustration-caption">{step.title.toUpperCase()} · WITH CARE</span></div>
          <div className="step-copy"><span className="overline">{step.kicker}</span><h3>{step.title} what matters.</h3><p>{step.body}</p>
            <div className="voice-demo"><span className="voice-icon"><Volume2 size={17} /></span><div><small>VOICE PROMPT</small><p>“{step.voice[language]}”</p></div><button onClick={speak} aria-label={`Hear ${step.title} example read aloud`} title="Hear this prompt"><Volume2 size={16} /></button></div>
            <div className="language-tags"><span>Available in</span>{(Object.keys(langNames) as Language[]).map((code) => <button key={code} aria-pressed={language === code} onClick={() => setLanguage(code)}>{langNames[code]}</button>)}</div>
          </div>
        </motion.div>
      </div>
      <div className="care-principles"><span><Zap size={16} /> One big, tactile SOS button</span><span><Accessibility size={16} /> Designed for different abilities</span><span><Mic2 size={16} /> A voice-led experience</span></div>
    </section>
  );
}

function PlatformSection() {
  const flow = [
    { icon: <Radio size={20} />, index: "01", title: "CareLink device", copy: "Prototype sensors notice a suspected event." },
    { icon: <Zap size={20} />, index: "02", title: "SOS / fall alert", copy: "A voice prompt asks if help is needed." },
    { icon: <Wifi size={20} />, index: "03", title: "Shared care record", copy: "Demo architecture syncs for each role." },
    { icon: <HeartPulse size={20} />, index: "04", title: "People who care", copy: "Patient, caregiver, clinician see the same event." },
  ];
  const stack = [
    { icon: <Cpu size={17} />, name: "ESP32", role: "device & sensors" },
    { icon: <Radio size={17} />, name: "Firebase", role: "proposed data platform" },
    { icon: <Sparkles size={17} />, name: "Gemini AI", role: "record explanations" },
    { icon: <Bluetooth size={17} />, name: "Wi-Fi / BLE", role: "device connectivity" },
  ];
  return (
    <section className="platform-section section-pad" id="platform" aria-labelledby="platform-title">
      <motion.div className="platform-heading" {...reveal}>
        <div><p className="eyebrow"><span className="eyebrow-dot" /> THE THREAD THAT CONNECTS</p><h2 id="platform-title">Many moving parts.<br /><em>One shared picture.</em></h2></div>
        <p className="section-intro">A proposed open platform connects a simple device to a coordinated care circle. People remain at the centre; technology helps the handoff feel clearer.</p>
      </motion.div>
      <motion.div className="architecture-panel" {...reveal}>
        <div className="architecture-topline"><span>HOW AN ALERT TRAVELS</span><span><span className="architecture-live" /> CONCEPT ARCHITECTURE</span></div>
        <div className="architecture-flow">
          {flow.map((item, index) => <div className="architecture-node" key={item.index}><span className="architecture-index">{item.index}</span><div className="architecture-icon">{item.icon}</div><strong>{item.title}</strong><p>{item.copy}</p>{index < flow.length - 1 && <span className="architecture-arrow"><ArrowRight size={17} /></span>}</div>)}
        </div>
        <div className="stack-line"><span className="stack-label">PROPOSED STACK</span>{stack.map((item) => <div className="stack-chip" key={item.name}>{item.icon}<span><strong>{item.name}</strong><small>{item.role}</small></span></div>)}</div>
      </motion.div>
      <div className="platform-footnote"><span><LockKeyhole size={16} /> Consent-first access</span><span><BatteryFull size={16} /> Low-power thinking</span><span><CircleHelp size={16} /> Human-led decisions</span></div>
      <p className="source-note">This is a proposed technical architecture, not a live or production system. CareLink explains records and never diagnoses.</p>
    </section>
  );
}

function TrustSection() {
  const commitments = [
    { icon: <ShieldCheck size={20} />, title: "Your care. Your say.", text: "Patient consent controls who can see what, with each access request recorded in an audit log." },
    { icon: <LockKeyhole size={20} />, title: "Private by design.", text: "A public QR code would carry no medical details—only a short-lived, revocable token." },
    { icon: <Accessibility size={20} />, title: "Made for real life.", text: "Large, high-contrast text, one tactile button, and voice-led support across languages." },
    { icon: <HeartPulse size={20} />, title: "Care, not diagnosis.", text: "Sensors are prototype-level. AI can explain a record; it cannot diagnose or replace a clinician." },
  ];
  const myth = [
    ["It replaces doctors.", "It supports people and never diagnoses."],
    ["You need smartphone skills.", "One tactile button and voice support come first."],
    ["It needs constant internet.", "Offline kiosk support with later sync is on the roadmap."],
    ["QR codes show your records.", "A code carries no medical data."],
  ];
  return (
    <section className="trust-section section-pad" id="trust" aria-labelledby="trust-title">
      <div className="trust-heading"><motion.div {...reveal}><p className="eyebrow"><span className="eyebrow-dot" /> TRUST IS PART OF THE DESIGN</p><h2 id="trust-title">Built to help.<br /><em>Built to be honest.</em></h2></motion.div><motion.p className="section-intro" {...reveal}>Safety starts with clarity: what CareLink can do, what it cannot do, and who stays in control.</motion.p></div>
      <div className="trust-grid">{commitments.map((item) => <motion.article className="trust-card" key={item.title} {...reveal}><div className="trust-icon">{item.icon}</div><h3>{item.title}</h3><p>{item.text}</p><Check size={16} className="trust-check" /></motion.article>)}</div>
      <div className="myth-list"><div className="myth-heading"><span className="overline">LET’S BE CLEAR</span><h3>Good care starts with<br />the right expectations.</h3></div><div>{myth.map(([bad, good]) => <div className="myth-row" key={bad}><span>{bad}</span><ArrowRight size={15} /><strong>{good}</strong></div>)}</div></div>
    </section>
  );
}

function RoadmapSection() {
  const milestones = [
    { period: "MONTHS 0—3", name: "Make the basics kind", body: "Accessibility modes, multilingual voice navigation, and clearer caregiver records." },
    { period: "MONTHS 3—6", name: "Connect the device", body: "ESP32 integration, live telemetry, SOS flow, and caregiver notifications." },
    { period: "MONTHS 6—12", name: "Support the handoff", body: "Validated fall and motion detection, plus doctor and ER alert pathways." },
    { period: "12 MONTHS ON", name: "Grow with the community", body: "Offline kiosk support, ASHA worker pilots, and language coverage at scale." },
  ];
  return (
    <section className="roadmap-section section-pad" id="roadmap" aria-labelledby="roadmap-title">
      <div className="roadmap-heading"><motion.div {...reveal}><p className="eyebrow"><span className="eyebrow-dot" /> GOOD CARE TAKES A VILLAGE</p><h2 id="roadmap-title">From one home<br /><em>to every village.</em></h2></motion.div><motion.p className="section-intro" {...reveal}>The next chapter grows from a family's home to a wider circle: community, clinic, district, and beyond.</motion.p></div>
      <div className="roadmap-track">{milestones.map((item, index) => <motion.article className="milestone" key={item.period} {...reveal}><span className="milestone-point"><i /></span><span className="milestone-period">{item.period}</span><span className="milestone-index">0{index + 1}</span><h3>{item.name}</h3><p>{item.body}</p></motion.article>)}</div>
      <div className="roadmap-coverage"><span className="coverage-label">A GROWING CIRCLE OF CARE</span><div><span>HOME</span><ChevronRight size={14} /><span>COMMUNITY</span><ChevronRight size={14} /><span>CLINIC</span><ChevronRight size={14} /><span>DISTRICT</span><ChevronRight size={14} /><span>STATE & BEYOND</span></div><small>Offline kiosk mode and ABDM interoperability are planned, not currently available.</small></div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer"><div className="footer-main"><Wordmark /><p>Care within reach.<br />And people within it.</p><div className="footer-nav"><a href="#explore">Explore</a><a href="#care">How it works</a><a href="#trust">Trust</a><a href="#roadmap">Roadmap</a></div><a className="back-top" href="#top">Back to top <ArrowUpRight size={16} /></a></div><div className="footer-bottom"><span>TEAM MEDISYNC · CARELINK · SWASTHYA 2026</span><span>Prototype concept · Not a diagnostic device · Manual SOS remains central</span><span>3D part-library models credited CC BY-SA 4.0</span></div></footer>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        <main id="main">
          <Hero />
          <NeedSection />
          <DeferredPendantViewer />
          <CareSection />
          <CareConsole />
          <PlatformSection />
          <TrustSection />
          <RoadmapSection />
          <section className="closing-cta"><div className="closing-orbit" /><span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> CARE SHOULD FEEL CLOSER</span><h2>One touch can<br /><em>change the distance.</em></h2><p>Get to know the CareLink prototype, its people-first promise, and the ideas behind it.</p><a href="#explore" className="button button-light">Explore the pendant <ArrowRight size={17} /></a><span className="closing-note">Prototype concept · Demonstration only</span></section>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
