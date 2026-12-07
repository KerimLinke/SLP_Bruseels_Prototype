"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageSwitch } from "@/components/LanguageSwitch";

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header className="mb-2 mt-4">
        <h1 className="text-3xl font-bold">{t.app.title}</h1>
        <p className="mt-1 text-lg text-slate-600">{t.app.tagline}</p>
      </header>

      <Link
        href="/record"
        className="flex flex-1 flex-col items-center justify-center gap-2 rounded-3xl bg-red-600 p-6 text-white shadow-lg active:bg-red-700"
      >
        <span aria-hidden className="text-6xl">🎙️</span>
        <span className="text-3xl font-bold">{t.home.record}</span>
        <span className="text-lg text-red-100">{t.home.recordHint}</span>
      </Link>

      <Link
        href="/library"
        className="flex flex-1 flex-col items-center justify-center gap-2 rounded-3xl bg-slate-800 p-6 text-white shadow-lg active:bg-slate-900"
      >
        <span aria-hidden className="text-6xl">📚</span>
        <span className="text-3xl font-bold">{t.home.library}</span>
        <span className="text-lg text-slate-300">{t.home.libraryHint}</span>
      </Link>

      <LanguageSwitch />
    </div>
  );
}
