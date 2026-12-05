import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Language } from "../data";

const STORAGE_KEY = "carelink-language";

function detectInitialLanguage(): Language {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "bn" || saved === "hi") return saved;
  } catch {
    // ignore storage errors
  }
  const nav = window.navigator.language.toLowerCase();
  if (nav.startsWith("bn")) return "bn";
  if (nav.startsWith("hi")) return "hi";
  return "en";
}

export interface TranslationSet {
  navCare: string;
  navExplore: string;
  navConsole: string;
  navTrust: string;
  heroCtaExplore: string;
  heroCtaConsole: string;
  consoleSimulateFall: string;
  consoleSos: string;
  consoleReset: string;
  stageWearable: string;
  stageDevice: string;
  stageInside: string;
}

const TRANSLATIONS: Record<Language, TranslationSet> = {
  en: {
    navCare: "Care flow",
    navExplore: "3D Pendant",
    navConsole: "Live demo",
    navTrust: "Trust",
    heroCtaExplore: "Explore the 3D pendant",
    heroCtaConsole: "Try caregiver demo",
    consoleSimulateFall: "Simulate fall",
    consoleSos: "SOS help",
    consoleReset: "Reset example",
    stageWearable: "01 — WEARABLE",
    stageDevice: "02 — DEVICE",
    stageInside: "03 — INSIDE",
  },
  bn: {
    navCare: "যত্নের ধাপ",
    navExplore: "৩ডি পেন্ডেন্ট",
    navConsole: "লাইভ ডেমো",
    navTrust: "আস্থা",
    heroCtaExplore: "৩ডি পেন্ডেন্ট দেখুন",
    heroCtaConsole: "কেয়ারগিভার ডেমো দেখুন",
    consoleSimulateFall: "পড়ে যাওয়া পরীক্ষা",
    consoleSos: "SOS সাহায্য",
    consoleReset: "রিসেট করুন",
    stageWearable: "০১ — পরিধেয়",
    stageDevice: "০২ — ডিভাইস",
    stageInside: "০৩ — ভেতরের অংশ",
  },
  hi: {
    navCare: "देखभाल प्रक्रिया",
    navExplore: "3D पेंडेंट",
    navConsole: "लाइव डेमो",
    navTrust: "भरोसा",
    heroCtaExplore: "3D पेंडेंट देखें",
    heroCtaConsole: "केयरगिवर डेमो देखें",
    consoleSimulateFall: "गिरने का परीक्षण",
    consoleSos: "SOS मदद",
    consoleReset: "रीसेट करें",
    stageWearable: "01 — वियरेबल",
    stageDevice: "02 — डिवाइस",
    stageInside: "03 — अंदरूनी हिस्से",
  },
};

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationSet;
  formatTime: (date: Date) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(detectInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    const locale = language === "bn" ? "bn-IN" : language === "hi" ? "hi-IN" : "en-IN";
    return {
      language,
      setLanguage,
      t: TRANSLATIONS[language],
      formatTime: (date: Date) =>
        new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date),
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
