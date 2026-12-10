"use client";

// Record flow: choose audio/video → record audio → listen back → save to library or discard.
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { uploadPresigned } from "@vercel/blob/client";
import { format, useLanguage } from "@/components/LanguageProvider";
import { PageHeader } from "@/components/PageHeader";
import { PinPrompt } from "@/components/PinPrompt";
import { api, errorMessage, isWrongPin, pinStore } from "@/components/api";
import { formatDuration, useRecorder, type Recording } from "@/components/useRecorder";
import { ui } from "@/components/ui";

type Step = "choose" | "video" | "audio";

export default function RecordPage() {
  const { t } = useLanguage();
  const [step, setStep] = useState<Step>("choose");

  return (
    <>
      <PageHeader title={t.record.title} onBack={step === "choose" ? undefined : () => setStep("choose")} />
      {step === "choose" && <ChooseMode onChoose={setStep} />}
      {step === "video" && <VideoComingSoon onUseAudio={() => setStep("audio")} />}
      {step === "audio" && <AudioRecorder />}
    </>
  );
}

function ChooseMode({ onChoose }: { onChoose: (step: Step) => void }) {
  const { t } = useLanguage();
  const option =
    "flex min-h-32 w-full flex-col items-center justify-center gap-1 rounded-3xl p-6 shadow-lg";

  return (
    <div className="flex flex-1 flex-col gap-5">
      <h2 className="text-xl font-semibold text-slate-700">{t.record.chooseTitle}</h2>
      <button type="button" onClick={() => onChoose("audio")} className={`${option} bg-red-600 text-white active:bg-red-700`}>
        <span aria-hidden className="text-5xl">🎙️</span>
        <span className="text-2xl font-bold">{t.record.audioOnly}</span>
        <span className="text-lg text-red-100">{t.record.audioOnlyHint}</span>
      </button>
      <button type="button" onClick={() => onChoose("video")} className={`${option} bg-slate-200 text-slate-800 active:bg-slate-300`}>
        <span aria-hidden className="text-5xl">🎥</span>
        <span className="text-2xl font-bold">{t.record.video}</span>
        <span className="text-lg text-slate-600">{t.record.videoHint}</span>
        <span className="mt-1 rounded-full bg-amber-100 px-3 py-1 text-base font-semibold text-amber-800">
          {t.record.comingSoon}
        </span>
      </button>
    </div>
  );
}

function VideoComingSoon({ onUseAudio }: { onUseAudio: () => void }) {
  const { t } = useLanguage();
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <span aria-hidden className="text-7xl">🎥</span>
      <span className="rounded-full bg-amber-100 px-4 py-2 text-lg font-semibold text-amber-800">
        {t.record.comingSoon}
      </span>
      <p className="text-xl text-slate-700">{t.record.videoComingSoon}</p>
      <button type="button" onClick={onUseAudio} className={ui.primary}>
        🎙️ {t.record.useAudio}
      </button>
    </section>
  );
}

function AudioRecorder() {
  const { t } = useLanguage();
  const { status, elapsedMs, level, recording, start, stop, discard } = useRecorder();

  if (status === "denied" || status === "nomic" || status === "unsupported" || status === "error") {
    const message =
      status === "denied"
        ? t.record.denied
        : status === "nomic"
          ? t.record.noMic
          : status === "unsupported"
            ? t.record.unsupported
            : t.common.errorGeneric;
    return (
      <section className="flex flex-col gap-5">
        <div className={ui.error}>
          {status === "denied" && <p className="mb-2 text-xl font-bold">🚫 {t.record.deniedTitle}</p>}
          <p>{message}</p>
        </div>
        {status !== "unsupported" && (
          <button type="button" onClick={start} className={ui.primary}>
            ↻ {t.common.tryAgain}
          </button>
        )}
      </section>
    );
  }

  if (status === "stopped" && recording) {
    return <ReviewRecording recording={recording} onDiscard={discard} />;
  }

  const isRecording = status === "recording";
  return (
    <section className="flex flex-1 flex-col items-center gap-6">
      <p className="w-full rounded-xl bg-blue-50 p-4 text-center text-lg font-semibold text-blue-900">
        🎧 {t.record.headsetHint}
      </p>

      <p className="font-mono text-6xl font-bold tabular-nums text-slate-900" aria-live="off">
        {formatDuration(elapsedMs)}
      </p>

      <LevelMeter level={level} active={isRecording} />

      <button
        type="button"
        onClick={isRecording ? stop : start}
        disabled={status === "requesting"}
        className={`flex h-48 w-48 flex-col items-center justify-center gap-1 rounded-full text-3xl font-bold text-white shadow-xl transition-colors disabled:opacity-60 ${
          isRecording ? "bg-slate-900 active:bg-slate-700" : "bg-red-600 active:bg-red-700"
        }`}
      >
        <span aria-hidden className="text-5xl">{isRecording ? "⏹" : "🎙️"}</span>
        {isRecording ? t.record.stop : t.record.start}
      </button>

      <p className="text-center text-lg text-slate-600">
        {status === "requesting" ? t.record.requesting : isRecording ? `🔴 ${t.record.recording}` : t.record.ready}
      </p>
    </section>
  );
}

/** 12 bars that light up with the microphone volume. */
function LevelMeter({ level, active }: { level: number; active: boolean }) {
  const { t } = useLanguage();
  const BARS = 12;
  const lit = active ? Math.round(level * BARS) : 0;
  return (
    <div role="meter" aria-label={t.record.level} aria-valuemin={0} aria-valuemax={1} aria-valuenow={level} className="flex h-10 w-full items-end gap-1.5">
      {Array.from({ length: BARS }, (_, i) => (
        <div
          key={i}
          className={`flex-1 rounded-sm transition-colors ${
            i < lit ? (i < 7 ? "bg-green-500" : i < 10 ? "bg-yellow-400" : "bg-red-500") : "bg-slate-200"
          }`}
          style={{ height: `${30 + (i / BARS) * 70}%` }}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// After stopping: listen back, then save (title + PIN) or discard
// ---------------------------------------------------------------------------

type Phase = "review" | "confirmDiscard" | "form" | "pin" | "uploading";

// File extension per audio type, e.g. audio/mp4 → .m4a
const EXTENSIONS: Record<string, string> = {
  "audio/mp4": "m4a",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mpeg": "mp3",
  "audio/aac": "aac",
  "audio/wav": "wav",
};

/** "audio/webm;codecs=opus" → "audio/webm" (and "video/…" → "audio/…" just in case). */
function baseAudioType(mimeType: string) {
  const base = mimeType.split(";")[0].trim().toLowerCase().replace(/^video\//, "audio/");
  return base in EXTENSIONS ? base : "audio/webm";
}

function newId() {
  // e.g. "lz3k9q1a-4f9c2b7e" – time-based prefix + random part, lowercase only.
  return `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}`;
}

function ReviewRecording({ recording, onDiscard }: { recording: Recording; onDiscard: () => void }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("review");
  const [title, setTitle] = useState("");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const upload = async (pin: string) => {
    setPhase("uploading");
    setProgress(0);
    setError(null);
    try {
      // Make sure the remembered PIN is still valid before uploading a large file.
      await api("/api/pin", { method: "POST", pin });
      const { access } = await api<{ access: "public" | "private" }>("/api/storage");

      const id = newId();
      const contentType = baseAudioType(recording.mimeType);
      // 1) Audio goes directly from the phone to Vercel Blob (our server only signs the request).
      const blob = await uploadPresigned(`audio/${id}.${EXTENSIONS[contentType]}`, recording.blob, {
        access,
        contentType,
        handleUploadUrl: "/api/upload",
        headers: { "x-edit-pin": pin }, // only sent to our /api/upload route
        multipart: recording.blob.size > 25 * 1024 * 1024, // big files in parts
        onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)),
      });
      // 2) Create the library entry pointing to the audio.
      await api("/api/entries", {
        method: "POST",
        pin,
        body: { id, title, audioUrl: blob.url, audioPathname: blob.pathname, audioContentType: contentType },
      });
      router.push(`/library/${id}`);
    } catch (err) {
      setError(errorMessage(err, t, t.record.saveError));
      setPhase(isWrongPin(err) ? "pin" : "form");
    }
  };

  const submitTitle = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t.record.titleRequired);
      return;
    }
    const pin = pinStore.get();
    if (pin) upload(pin);
    else setPhase("pin");
  };

  return (
    <section className="flex flex-col gap-5">
      <div className={ui.card}>
        <h2 className="mb-3 text-xl font-bold">
          ▶ {t.record.reviewTitle} · {formatDuration(recording.durationMs)}
        </h2>
        <audio controls src={recording.url} className="w-full" />
      </div>

      {error && phase !== "pin" && <p className={ui.error}>{error}</p>}

      {phase === "review" && (
        <>
          <button type="button" onClick={() => setPhase("form")} className={ui.primary}>
            💾 {t.record.saveToLibrary}
          </button>
          <button type="button" onClick={() => setPhase("confirmDiscard")} className={ui.secondary}>
            🗑️ {t.record.discard}
          </button>
        </>
      )}

      {phase === "confirmDiscard" && (
        <div className={`${ui.card} flex flex-col gap-4`}>
          <p className="text-lg font-semibold">{t.record.discardConfirm}</p>
          <button type="button" onClick={onDiscard} className={ui.danger}>
            🗑️ {t.record.discardYes}
          </button>
          <button type="button" onClick={() => setPhase("review")} className={ui.secondary}>
            {t.common.cancel}
          </button>
        </div>
      )}

      {phase === "form" && (
        <form onSubmit={submitTitle} className="flex flex-col gap-4">
          <div>
            <label htmlFor="title" className={ui.label}>
              {t.record.titleLabel}
            </label>
            <input
              id="title"
              autoFocus
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.record.titlePlaceholder}
              className={ui.input}
            />
          </div>
          <button type="submit" className={ui.primary}>
            💾 {t.common.save}
          </button>
          <button type="button" onClick={() => setPhase("review")} className={ui.secondary}>
            {t.common.cancel}
          </button>
        </form>
      )}

      {phase === "pin" && (
        <>
          {error && <p className={ui.error}>{error}</p>}
          <PinPrompt onDone={upload} onCancel={() => setPhase("form")} />
        </>
      )}

      {phase === "uploading" && (
        <div className={`${ui.card} flex flex-col gap-3`}>
          <p className="text-lg font-semibold">{format(t.record.uploading, { percent: progress })}</p>
          <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-slate-900 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
    </section>
  );
}
