"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import de from "@/locales/de.json";
import en from "@/locales/en.json";

export type Locale = "de" | "en";
export type Messages = typeof en;

// `satisfies` makes TypeScript complain if de.json is missing a key from en.json.
export const messages = { en, de: de satisfies Messages } as const;

// English is the default. The server-rendered HTML is always in this language,
// so link previews, AIs and users without JavaScript see English text.
export const DEFAULT_LOCALE: Locale = "en";
const STORAGE_KEY = "locale";

/** Fills placeholders: format("Uploading… {percent}%", { percent: 40 }) → "Uploading… 40%". */
export function format(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

function isLocale(value: string | null): value is Locale {
  return value === "en" || value === "de";
}

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Messages;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  // Pick the language once on the client (URL and localStorage don't exist on the server).
  // Priority: 1) ?lang=en / ?lang=de in the URL (also saved), 2) saved choice, 3) English.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (isLocale(fromUrl)) {
      window.localStorage.setItem(STORAGE_KEY, fromUrl);
      setLocaleState(fromUrl);
      return;
    }
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) setLocaleState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t: messages[locale] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
