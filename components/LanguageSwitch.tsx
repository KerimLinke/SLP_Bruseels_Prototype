"use client";

import { messages, useLanguage, type Locale } from "./LanguageProvider";

const LOCALES: Locale[] = ["de", "en"];

export function LanguageSwitch() {
  const { locale, setLocale, t } = useLanguage();

  return (
    <div
      role="radiogroup"
      aria-label={t.language.switchLabel}
      className="flex w-full rounded-2xl bg-slate-200 p-1.5"
    >
      {LOCALES.map((code) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={messages[code].language.name}
            onClick={() => setLocale(code)}
            className={`flex-1 rounded-xl py-4 text-xl font-bold transition-colors ${
              active ? "bg-white text-slate-900 shadow" : "text-slate-500 active:bg-slate-300"
            }`}
          >
            {messages[code].language.code}
          </button>
        );
      })}
    </div>
  );
}
