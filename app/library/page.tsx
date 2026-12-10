"use client";

// Library: real recordings from Vercel Blob (newest first), then the built-in examples.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader } from "@/components/PageHeader";
import { api, type EntrySummary } from "@/components/api";
import { ui } from "@/components/ui";

const itemClass = `${ui.card} block min-h-14 active:bg-slate-100`;

export default function LibraryPage() {
  const { t, locale } = useLanguage();
  const [entries, setEntries] = useState<EntrySummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api<EntrySummary[]>("/api/entries")
      .then(setEntries)
      .catch(() => setFailed(true));
  }, []);

  return (
    <>
      <PageHeader title={t.library.title} />

      <h2 className="mb-3 text-lg font-semibold text-slate-600">{t.library.subtitle}</h2>
      <ul className="mb-8 flex flex-col gap-4">
        {failed && <li className={ui.error}>{t.library.loadError}</li>}
        {!failed && entries === null && <li className="text-lg text-slate-500">{t.common.loading}</li>}
        {entries?.length === 0 && <li className="text-lg text-slate-500">{t.library.empty}</li>}
        {entries?.map((entry) => (
          <li key={entry.id}>
            <Link href={`/library/${entry.id}`} className={itemClass}>
              <p className="text-sm font-semibold text-slate-500">
                🎙️ {new Date(entry.createdAt).toLocaleDateString(locale)}
              </p>
              <h3 className="mt-1 text-xl font-bold text-slate-900">{entry.title}</h3>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mb-3 text-lg font-semibold text-slate-600">{t.library.examples}</h2>
      <ul className="flex flex-col gap-4">
        {t.library.entries.map((entry) => (
          <li key={entry.id}>
            <Link href={`/library/${entry.id}`} className={itemClass}>
              <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                {t.library.example} · {entry.machine}
              </p>
              <h3 className="mt-1 text-xl font-bold text-slate-900">{entry.title}</h3>
              <p className="mt-2 text-base text-slate-600">
                ▶ {entry.duration} {t.library.minutes} · {entry.steps} {t.library.steps}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
