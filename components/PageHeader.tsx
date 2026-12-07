"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider";

export function PageHeader({ title }: { title: string }) {
  const { t } = useLanguage();

  return (
    <header className="mb-6 flex items-center gap-3">
      <Link
        href="/"
        className="flex items-center gap-1 rounded-xl bg-slate-200 px-4 py-3 text-lg font-semibold text-slate-800 active:bg-slate-300"
      >
        <span aria-hidden>←</span> {t.nav.back}
      </Link>
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
    </header>
  );
}
