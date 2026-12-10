"use client";

// One library entry: audio player, transcript, AI summary.
// Real entries can be edited and deleted (PIN required). Example entries ("demo-…") come
// from the translation files and are read-only.
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { format, useLanguage } from "@/components/LanguageProvider";
import { PageHeader } from "@/components/PageHeader";
import { PinPrompt } from "@/components/PinPrompt";
import { Markdown } from "@/components/Markdown";
import { api, ApiError, errorMessage, isWrongPin, pinStore, type EntryDetail } from "@/components/api";
import { ui } from "@/components/ui";

type View = {
  title: string;
  createdAt?: string;
  playbackUrl?: string;
  downloadUrl?: string;
  transcript: string;
  summary: string;
  isExample: boolean;
};

export default function EntryPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const example = t.library.entries.find((e) => e.id === id);

  const [entry, setEntry] = useState<EntryDetail | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ok" | "notFound" | "error">(
    example ? "ok" : "loading",
  );
  const [mode, setMode] = useState<"view" | "pin" | "edit">("view");
  const [savedNotice, setSavedNotice] = useState(false);

  const load = useCallback(() => {
    api<EntryDetail>(`/api/entries/${id}`)
      .then((data) => {
        setEntry(data);
        setLoadState("ok");
      })
      .catch((err) => setLoadState(err instanceof ApiError && err.status === 404 ? "notFound" : "error"));
  }, [id]);

  useEffect(() => {
    if (!example) load();
  }, [example, load]);

  const view: View | null = example
    ? { title: example.title, transcript: example.transcript, summary: example.summary, isExample: true }
    : entry && { ...entry, isExample: false };

  const startEditing = () => {
    setSavedNotice(false);
    setMode(pinStore.get() ? "edit" : "pin");
  };

  return (
    <>
      <PageHeader title={t.library.title} href="/library" />

      {loadState === "loading" && <p className="text-lg text-slate-500">{t.common.loading}</p>}
      {loadState === "notFound" && <p className={ui.error}>{t.entry.notFound}</p>}
      {loadState === "error" && <p className={ui.error}>{t.library.loadError}</p>}

      {view && mode === "pin" && <PinPrompt onDone={() => setMode("edit")} onCancel={() => setMode("view")} />}

      {view && entry && mode === "edit" && (
        <EditForm
          entry={entry}
          onCancel={() => setMode("view")}
          onSaved={(updated) => {
            setEntry(updated);
            setMode("view");
            setSavedNotice(true);
          }}
          onPinRejected={() => setMode("pin")}
        />
      )}

      {view && mode === "view" && (
        <article className="flex flex-col gap-6">
          {savedNotice && <p className={ui.success}>✓ {t.entry.saved}</p>}

          <header>
            <h2 className="text-3xl font-bold leading-tight text-slate-900">{view.title}</h2>
            {view.createdAt && (
              <EntryDate iso={view.createdAt} />
            )}
          </header>

          {view.playbackUrl ? (
            <div className="flex flex-col gap-3">
              <audio controls preload="metadata" src={view.playbackUrl} className="w-full" />
              {view.downloadUrl && (
                <a href={view.downloadUrl} download className={ui.secondary}>
                  ⬇️ {t.entry.download}
                </a>
              )}
            </div>
          ) : (
            <p className="rounded-xl bg-slate-100 p-4 text-base text-slate-600">🔇 {t.entry.noAudio}</p>
          )}

          <section className={ui.card}>
            <h3 className="mb-3 text-xl font-bold">📝 {t.entry.transcript}</h3>
            {view.transcript ? (
              <p className="whitespace-pre-wrap text-lg leading-relaxed text-slate-800">{view.transcript}</p>
            ) : (
              <p className="text-lg text-slate-500">{t.entry.noTranscript}</p>
            )}
          </section>

          <section className={ui.card}>
            <h3 className="mb-3 text-xl font-bold">✨ {t.entry.summary}</h3>
            {view.summary ? (
              <Markdown>{view.summary}</Markdown>
            ) : (
              <p className="text-lg text-slate-500">{t.entry.noSummary}</p>
            )}
          </section>

          {!view.isExample && (
            <button type="button" onClick={startEditing} className={ui.secondary}>
              ✏️ {t.entry.edit}
            </button>
          )}
        </article>
      )}
    </>
  );
}

function EntryDate({ iso }: { iso: string }) {
  const { t, locale } = useLanguage();
  const date = new Date(iso).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
  return <p className="mt-2 text-base text-slate-500">{format(t.entry.recordedOn, { date })}</p>;
}

function EditForm({
  entry,
  onCancel,
  onSaved,
  onPinRejected,
}: {
  entry: EntryDetail;
  onCancel: () => void;
  onSaved: (entry: EntryDetail) => void;
  onPinRejected: () => void;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const [title, setTitle] = useState(entry.title);
  const [transcript, setTranscript] = useState(entry.transcript);
  const [summary, setSummary] = useState(entry.summary);
  const [busy, setBusy] = useState<"saving" | "deleting" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleError = (err: unknown, fallback: string) => {
    setBusy(null);
    if (isWrongPin(err)) onPinRejected();
    else setError(errorMessage(err, t, fallback));
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError(t.record.titleRequired);
    setBusy("saving");
    setError(null);
    try {
      await api(`/api/entries/${entry.id}`, {
        method: "PUT",
        pin: pinStore.get() ?? "",
        body: { title, transcript, summary },
      });
      onSaved({ ...entry, title: title.trim(), transcript, summary });
    } catch (err) {
      handleError(err, t.entry.saveError);
    }
  };

  const remove = async () => {
    setBusy("deleting");
    setError(null);
    try {
      await api(`/api/entries/${entry.id}`, { method: "DELETE", pin: pinStore.get() ?? "" });
      router.push("/library");
    } catch (err) {
      handleError(err, t.entry.deleteError);
    }
  };

  const textareaClass = `${ui.input} min-h-56 leading-relaxed`;

  return (
    <form onSubmit={save} className="flex flex-col gap-5">
      <h2 className="text-2xl font-bold">✏️ {t.entry.editTitle}</h2>

      <div>
        <label htmlFor="title" className={ui.label}>{t.entry.titleLabel}</label>
        <input id="title" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className={ui.input} />
      </div>

      <div>
        <label htmlFor="transcript" className={ui.label}>{t.entry.transcriptLabel}</label>
        <textarea id="transcript" rows={10} value={transcript} onChange={(e) => setTranscript(e.target.value)} className={textareaClass} />
      </div>

      <div>
        <label htmlFor="summary" className={ui.label}>{t.entry.summaryLabel}</label>
        <p className="mb-2 font-mono text-sm text-slate-500">{t.entry.summaryHelp}</p>
        <textarea id="summary" rows={12} value={summary} onChange={(e) => setSummary(e.target.value)} className={`${textareaClass} font-mono text-base`} />
      </div>

      {error && <p className={ui.error}>{error}</p>}

      <button type="submit" disabled={busy !== null} className={ui.primary}>
        {busy === "saving" ? t.common.saving : `💾 ${t.common.save}`}
      </button>
      <button type="button" onClick={onCancel} disabled={busy !== null} className={ui.secondary}>
        {t.common.cancel}
      </button>

      <hr className="my-2 border-slate-200" />

      {confirmDelete ? (
        <div className="flex flex-col gap-4 rounded-2xl bg-red-50 p-5">
          <p className="text-lg font-semibold text-red-900">{t.entry.deleteConfirm}</p>
          <button type="button" onClick={remove} disabled={busy !== null} className={ui.danger}>
            {busy === "deleting" ? t.entry.deleting : `🗑️ ${t.entry.deleteYes}`}
          </button>
          <button type="button" onClick={() => setConfirmDelete(false)} disabled={busy !== null} className={ui.secondary}>
            {t.common.cancel}
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirmDelete(true)} className={ui.danger}>
          🗑️ {t.entry.delete}
        </button>
      )}
    </form>
  );
}
