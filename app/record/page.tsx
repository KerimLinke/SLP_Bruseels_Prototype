"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader } from "@/components/PageHeader";

export default function RecordPage() {
  const { t } = useLanguage();

  return (
    <>
      <PageHeader title={t.record.title} />
      <section className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div
          aria-hidden
          className="flex h-40 w-40 items-center justify-center rounded-full bg-red-100 text-7xl"
        >
          🎙️
        </div>
        <p className="text-xl text-slate-700">{t.record.placeholder}</p>
        <span className="rounded-full bg-amber-100 px-4 py-2 text-base font-semibold text-amber-800">
          {t.record.comingSoon}
        </span>
      </section>
    </>
  );
}
