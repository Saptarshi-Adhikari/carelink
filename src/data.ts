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
    name: "Housing & lanyard loop",
    group: "outside",
    color: "#aec1b7",
    short: "Designed to stay within reach.",
    detail: "A lightweight pendant shell is intended to be worn on a lanyard and designed for repair rather than unnecessary replacement.",
    note: "The assembled view uses the supplied 3D scan; measurements are indicative.",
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
    note: "The breakdown includes an ESP32-WROOM-32 library model.",
  },
  {
    id: "max",
    name: "Pulse sensor",
    group: "inside",
    color: "#d26b62",
    short: "Pulse and oxygen estimates.",
    detail: "A MAX30102 optical sensor can estimate heart rate and blood-oxygen levels. These prototype readings are not diagnostic.",
    note: "Illustrative stand-in; sensor output is not medical advice.",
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
    title: "Capture",
    kicker: "A quieter kind of check-in",
    body: "Motion and pulse sensors gather a small set of signals in the background. The prototype is designed to keep the everyday experience simple.",
    voice: {
      en: "CareLink quietly checks a few basics, so you can focus on your day.",
      bn: "কেয়ারলিংক নীরবে কয়েকটি জরুরি তথ্য দেখে, যাতে আপনি নিজের দিনের দিকে মন দিতে পারেন।",
      hi: "केयरलिंक चुपचाप कुछ ज़रूरी संकेत देखता है, ताकि आप अपने दिन पर ध्यान दे सकें।",
    },
  },
  {
    title: "Alert",
    kicker: "A question before a siren",
    body: "If a fall is suspected, CareLink asks whether help is needed. A large, manual SOS button remains available at every step.",
    voice: {
      en: "Do you need help? You can answer on screen or press the red SOS button.",
      bn: "আপনার কি সাহায্য দরকার? পর্দায় উত্তর দিন, অথবা লাল SOS বোতামটি চাপুন।",
      hi: "क्या आपको मदद चाहिए? स्क्रीन पर जवाब दें या लाल SOS बटन दबाएँ।",
    },
  },
  {
    title: "Reach",
    kicker: "The right people, together",
    body: "A confirmed alert is intended to reach connected caregivers and clinicians with the event and relevant context—not noise.",
    voice: {
      en: "Your chosen caregiver can see the alert and the context that helps them respond.",
      bn: "আপনার বেছে নেওয়া পরিচর্যাকারী সতর্কবার্তা ও প্রয়োজনীয় তথ্য দেখতে পারবেন।",
      hi: "आपके चुने हुए देखभालकर्ता को अलर्ट और ज़रूरी जानकारी दिखाई देगी।",
    },
  },
  {
    title: "Explain",
    kicker: "Information in familiar words",
    body: "Voice and readable text can guide a person in Bengali, Hindi, or English. Explanations support human care; they never diagnose.",
    voice: {
      en: "You can hear clear guidance in Bengali, Hindi, or English.",
      bn: "বাংলা, হিন্দি, অথবা ইংরেজিতে স্পষ্ট নির্দেশনা শুনুন।",
      hi: "हिंदी, बंगाली या अंग्रेज़ी में साफ़ निर्देश सुनें।",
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
