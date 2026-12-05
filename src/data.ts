export type Language = "en" | "bn" | "hi";

export type PendantPart = {
  id: string;
  name: string;
  group: "outside" | "inside";
  color: string;
  short: string;
  detail: string;
  note: string;
};

export const parts: PendantPart[] = [
  {
    id: "sos",
    name: "SOS button",
    group: "outside",
    color: "#e25e50",
    short: "One press. Help on its way.",
    detail: "A large, tactile emergency button stays ready at the front of the pendant. Manual SOS is designed to work even when sensors fail.",
    note: "A hardware failsafe. The front scan is the supplied prototype model.",
  },
  {
    id: "oled",
    name: "OLED display",
    group: "outside",
    color: "#63a8a1",
    short: "Clear, at-a-glance guidance.",
    detail: "A high-contrast screen can show pulse, SpO₂ estimates, battery status, and short instructions in a readable format.",
    note: "Display model is representative; layout and scale are illustrative.",
  },
  {
    id: "speaker",
    name: "Speaker & buzzer",
    group: "outside",
    color: "#dfa345",
    short: "Prompts you can hear.",
    detail: "Audio prompts and emergency tones support a voice-first experience in Bengali, Hindi, and English.",
    note: "The breakdown includes the supplied open-library buzzer geometry.",
  },
  {
    id: "loop",
    name: "Front white enclosure",
    group: "outside",
    color: "#aec1b7",
    short: "Designed to stay within reach.",
    detail: "A lightweight front pendant shell with an integrated lanyard loop, OLED window, and SOS button bezel.",
    note: "Rendered from casing_front_white.glb.",
  },
  {
    id: "clear_cover",
    name: "Clear display cover",
    group: "outside",
    color: "#c7dfd5",
    short: "Protective optical band.",
    detail: "A transparent protective cover that shields the OLED display while keeping status indicators legible.",
    note: "Rendered from casing_clear.glb.",
  },
  {
    id: "rear_shell",
    name: "Rear white enclosure",
    group: "outside",
    color: "#d9e2dc",
    short: "Hollow back housing.",
    detail: "The rear enclosure houses the battery cavity, internal mounting ribs, and optical sensor window.",
    note: "Rendered from casing_back_white.glb.",
  },
  {
    id: "usbc",
    name: "USB-C charging port",
    group: "outside",
    color: "#778b8b",
    short: "Recharge, then reconnect.",
    detail: "USB-C charging is paired with low-power sleep modes to help the pendant stay available between charges.",
    note: "Port geometry is a simplified stand-in in the parts breakdown.",
  },
  {
    id: "esp32",
    name: "ESP32 controller",
    group: "inside",
    color: "#3c8872",
    short: "The small computer inside.",
    detail: "The ESP32 coordinates sensors, device communication, and power-saving behavior. Each planned device is authenticated individually.",
    note: "Rendered from CareLink_ESP32_MAX30102_Assembly.glb (combined ESP32 + MAX30102 board assembly).",
  },
  {
    id: "max",
    name: "Pulse sensor",
    group: "inside",
    color: "#d26b62",
    short: "Pulse and oxygen estimates.",
    detail: "A MAX30102 optical sensor can estimate heart rate and blood-oxygen levels. These prototype readings are not diagnostic.",
    note: "Rendered from CareLink_ESP32_MAX30102_Assembly.glb (combined ESP32 + MAX30102 board assembly); sensor output is not medical advice.",
  },
  {
    id: "mpu",
    name: "Motion sensor",
    group: "inside",
    color: "#8072bd",
    short: "Notices a possible fall.",
    detail: "A motion sensor combines accelerometer and gyroscope data to identify a suspected fall and begin a confirmation prompt.",
    note: "The package model is enlarged for visibility; fall detection requires clinical and field validation.",
  },
  {
    id: "battery",
    name: "Rechargeable battery",
    group: "inside",
    color: "#9aa8a4",
    short: "Power that travels with you.",
    detail: "A compact rechargeable cell powers the prototype and charges over USB-C.",
    note: "Illustrative LiPo battery stand-in; layout and scale are not manufacturing specifications.",
  },
];

export const careSteps = [
  {
    title: "Monitor",
    kicker: "A small set of signals, continuously",
    body: "An ESP32-based wearable collects heart-rate and SpO₂ estimates from a MAX30102, movement and orientation from an MPU6050, and a manual SOS button input. OLED and buzzer support at-a-glance and audible guidance.",
    voice: {
      en: "CareLink is checking a few signals. Your SOS button is always here if you need help.",
      bn: "কেয়ারলিংক কয়েকটি সংকেত দেখছে। সাহায্য দরকার হলে SOS বোতামটি সব সময় আপনার কাছে আছে।",
      hi: "केयरलिंक कुछ संकेत देख रहा है। मदद चाहिए तो SOS बटन हमेशा आपके पास है।",
    },
  },
  {
    title: "Check",
    kicker: "An unusual reading is not a diagnosis",
    body: "The backend compares current readings with the person’s previous records, their individual historical baseline, and clinician-configured monitoring thresholds. It also checks signal quality.",
    voice: {
      en: "That reading looks different. I’m checking the signal before we decide what to do.",
      bn: "এই মাপটি একটু আলাদা। কী করতে হবে ঠিক করার আগে আমি সংকেতটি যাচাই করছি।",
      hi: "यह रीडिंग कुछ अलग है। आगे तय करने से पहले मैं संकेत की गुणवत्ता जाँच रहा हूँ।",
    },
  },
  {
    title: "Recheck",
    kicker: "Confirm the signal before escalating",
    body: "If an unusual reading persists, CareLink requests another measurement when signal quality is poor. A sensor anomaly alone is not treated as a confirmed medical emergency.",
    voice: {
      en: "Please sit comfortably while I take that measurement once more.",
      bn: "অনুগ্রহ করে আরাম করে বসুন, আমি মাপটি আর একবার নিচ্ছি।",
      hi: "कृपया आराम से बैठें, मैं यह माप एक बार फिर ले रहा हूँ।",
    },
  },
  {
    title: "Ask",
    kicker: "A familiar voice, in your language",
    body: "The device or Android companion app can ask whether the person feels okay and needs assistance. Voice interaction is available in Bengali, Hindi, or English; a physical SOS press is always an option. Reminders and basic health information can also be spoken.",
    voice: {
      en: "Your readings seem unusual. Are you feeling okay? Do you need assistance?",
      bn: "আপনার মাপগুলো একটু অস্বাভাবিক। আপনি কি ঠিক আছেন? আপনার কি সাহায্য দরকার?",
      hi: "आपकी रीडिंग कुछ अलग लग रही है। क्या आप ठीक हैं? क्या आपको मदद चाहिए?",
    },
  },
  {
    title: "Notify",
    kicker: "One verified event, shared with the care circle",
    body: "On a manual SOS or verified emergency, the MediSync backend updates authorised family members, registered caregivers, and doctors. The dashboard can show the patient profile, latest available readings, event time, permission-enabled location, and acknowledgement status.",
    voice: {
      en: "Your chosen care team has been notified. They can see the alert and its latest available context.",
      bn: "আপনার বেছে নেওয়া পরিচর্যা দলকে জানানো হয়েছে। তারা সতর্কবার্তা ও সর্বশেষ তথ্য দেখতে পারবেন।",
      hi: "आपकी चुनी हुई देखभाल टीम को सूचना दे दी गई है। वे अलर्ट और उपलब्ध संदर्भ देख सकते हैं।",
    },
  },
  {
    title: "Escalate",
    kicker: "Choose the right response—with consent",
    body: "The Android app can initiate SMS to registered contacts, WhatsApp notifications through the official WhatsApp Business API, and phone-notification or emergency-call workflows. India’s unified emergency number 112 is part of a consent-led escalation path, not an automatic dispatch guarantee.",
    voice: {
      en: "Would you like us to start your agreed emergency-call workflow?",
      bn: "আপনার সম্মত জরুরি কলের প্রক্রিয়াটি কি শুরু করব?",
      hi: "क्या आपकी सहमति वाली आपातकालीन कॉल प्रक्रिया शुरू की जाए?",
    },
  },
  {
    title: "Acknowledge",
    kicker: "Make the handoff visible",
    body: "A caregiver can acknowledge the notification and record who responded, when they responded, whether help is being arranged, and the final event status when confirmed.",
    voice: {
      en: "A caregiver has acknowledged your alert. They are arranging the next step.",
      bn: "একজন পরিচর্যাকারী আপনার সতর্কবার্তাটি গ্রহণ করেছেন। তিনি পরবর্তী ব্যবস্থা করছেন।",
      hi: "एक देखभालकर्ता ने आपका अलर्ट स्वीकार किया है। वे अगला कदम तय कर रहे हैं।",
    },
  },
  {
    title: "Record",
    kicker: "A secure history, shared only with permission",
    body: "Relevant readings, SOS events, notifications, and acknowledgements belong in the patient’s MediSync profile with consent and access permissions. Doctors can review authorised summaries and historical trends.",
    voice: {
      en: "Your care team can review an authorised summary of this event and past trends.",
      bn: "আপনার পরিচর্যা দল এই ঘটনার অনুমোদিত সারাংশ ও আগের প্রবণতা দেখতে পারে।",
      hi: "आपकी देखभाल टीम इस घटना का अधिकृत सारांश और पिछले रुझान देख सकती है।",
    },
  },
];

export const idlePrompt: Record<Language, string> = {
  en: "How can I help you?",
  bn: "আমি কীভাবে সাহায্য করতে পারি?",
  hi: "मैं कैसे मदद करूँ?",
};

export const fallPrompt: Record<Language, string> = {
  en: "Do you need help?",
  bn: "আপনার কি সাহায্য দরকার?",
  hi: "क्या आपको मदद चाहिए?",
};

export const okLabel: Record<Language, string> = {
  en: "I’m OK",
  bn: "আমি ঠিক আছি",
  hi: "मैं ठीक हूँ",
};
