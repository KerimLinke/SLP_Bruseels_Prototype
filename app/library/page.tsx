"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader } from "@/components/PageHeader";

export default function LibraryPage() {
  const { t } = useLanguage();

  return (
    <>
      <PageHeader title={t.library.title} />
      <p className="mb-4 text-base text-slate-500">{t.library.subtitle}</p>
      <ul className="flex flex-col gap-4">
        {t.library.entries.map((entry) => (
          <li key={entry.id} className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              {entry.machine}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">{entry.title}</h2>
            <p className="mt-2 text-base text-slate-600">
              ▶ {entry.duration} {t.library.minutes} · {entry.steps} {t.library.steps}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
