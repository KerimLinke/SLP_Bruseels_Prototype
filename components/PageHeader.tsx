"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider";

const backClass =
  "flex min-h-14 shrink-0 items-center gap-1 rounded-xl bg-slate-200 px-4 text-lg font-semibold text-slate-800 active:bg-slate-300";

/** Title bar with a back button. Goes to `href` (default: home) or calls `onBack` if given. */
export function PageHeader({ title, href = "/", onBack }: { title: string; href?: string; onBack?: () => void }) {
  const { t } = useLanguage();
  const label = (
    <>
      <span aria-hidden>←</span> {t.nav.back}
    </>
  );

  return (
    <header className="mb-6 flex items-center gap-3">
      {onBack ? (
        <button type="button" onClick={onBack} className={backClass}>
          {label}
        </button>
      ) : (
        <Link href={href} className={backClass}>
          {label}
        </Link>
      )}
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
    </header>
  );
}
