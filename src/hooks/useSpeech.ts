import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Language } from "../data";

const VOICE_PREFERENCES: Record<Language, { locales: string[]; label: string }> = {
  en: { locales: ["en-IN", "en-GB", "en-US", "en"], label: "English" },
  bn: { locales: ["bn-IN", "bn-BD", "bn"], label: "Bengali" },
  hi: { locales: ["hi-IN", "hi"], label: "Hindi" },
};

function selectVoiceForLanguage(
  voices: SpeechSynthesisVoice[],
  language: Language,
): { voice: SpeechSynthesisVoice | null; hasNativeVoice: boolean } {
  if (voices.length === 0) return { voice: null, hasNativeVoice: false };

  const prefs = VOICE_PREFERENCES[language].locales;
  for (const locale of prefs) {
    const exact = voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase());
    if (exact) return { voice: exact, hasNativeVoice: true };
  }
  const prefix = language.toLowerCase();
  const partial = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (partial) return { voice: partial, hasNativeVoice: true };

  return { voice: null, hasNativeVoice: false };
}

export interface UseSpeechResult {
  isSupported: boolean;
  speaking: boolean;
  error: string | null;
  hasNativeVoice: boolean;
  missingVoiceNotice: string | null;
  speak: (text: string, lang?: Language) => void;
  stop: () => void;
}

export function useSpeech(activeLanguage: Language): UseSpeechResult {
  const isSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined";

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    isSupported ? window.speechSynthesis.getVoices() : [],
  );
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!isSupported) return;
    const synth = window.speechSynthesis;
    const updateVoices = () => setVoices(synth.getVoices());
    updateVoices();
    synth.addEventListener("voiceschanged", updateVoices);
    return () => {
      synth.removeEventListener("voiceschanged", updateVoices);
      synth.cancel();
    };
  }, [isSupported]);

  const { hasNativeVoice } = useMemo(
    () => selectVoiceForLanguage(voices, activeLanguage),
    [voices, activeLanguage],
  );

  const missingVoiceNotice = useMemo(() => {
    if (!isSupported) return "Browser speech synthesis is unavailable on this device.";
    if (voices.length > 0 && !hasNativeVoice) {
      return `No native ${VOICE_PREFERENCES[activeLanguage].label} voice is installed on this browser; playback may use a fallback voice.`;
    }
    return null;
  }, [activeLanguage, hasNativeVoice, isSupported, voices.length]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, lang: Language = activeLanguage) => {
      if (!isSupported || !text.trim()) {
        setError(isSupported ? null : "Speech synthesis is not supported in this browser.");
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();
      setError(null);

      const utterance = new SpeechSynthesisUtterance(text);
      const target = selectVoiceForLanguage(voices, lang);
      utterance.lang = VOICE_PREFERENCES[lang].locales[0];
      if (target.voice) utterance.voice = target.voice;
      utterance.rate = 0.94;
      utterance.pitch = 1;

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => {
        setSpeaking(false);
        utteranceRef.current = null;
      };
      utterance.onerror = (event) => {
        if (event.error !== "canceled" && event.error !== "interrupted") {
          setError(`Speech playback failed (${event.error}).`);
        }
        setSpeaking(false);
        utteranceRef.current = null;
      };

      utteranceRef.current = utterance;
      synth.speak(utterance);
    },
    [activeLanguage, isSupported, voices],
  );

  return {
    isSupported,
    speaking,
    error,
    hasNativeVoice,
    missingVoiceNotice,
    speak,
    stop,
  };
}
