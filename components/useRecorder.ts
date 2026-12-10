"use client";

// Records audio in the browser with getUserMedia + MediaRecorder.
// Also provides a running timer, an input level (0–1) and keeps the screen awake.
import { useCallback, useEffect, useRef, useState } from "react";

export type RecorderStatus =
  | "idle"
  | "requesting" // waiting for the user to allow the microphone
  | "recording"
  | "stopped" // a recording is ready to play back
  | "denied" // microphone permission refused
  | "nomic" // no microphone found
  | "unsupported" // browser can't record
  | "error";

export type Recording = { blob: Blob; url: string; mimeType: string; durationMs: number };

// First supported format wins. iPhone Safari records MP4/AAC, Chrome usually WebM/Opus.
// MP4/AAC goes first because it plays on every device.
const MIME_CANDIDATES = [
  "audio/mp4;codecs=mp4a.40.2",
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
];

function pickMimeType(): string | undefined {
  return MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type));
}

type Internals = {
  stream?: MediaStream;
  recorder?: MediaRecorder;
  audioContext?: AudioContext;
  animationFrame?: number;
  timer?: ReturnType<typeof setInterval>;
  wakeLock?: WakeLockSentinel | null;
  startedAt: number;
};

export function useRecorder() {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [level, setLevel] = useState(0);
  const [recording, setRecording] = useState<Recording | null>(null);
  const internals = useRef<Internals>({ startedAt: 0 });

  /** Keep the screen on while recording. Silently does nothing if not supported. */
  const requestWakeLock = useCallback(async () => {
    try {
      internals.current.wakeLock = (await navigator.wakeLock?.request("screen")) ?? null;
    } catch {
      // e.g. low battery mode or unsupported – recording still works.
    }
  }, []);

  /** Stops microphone, level meter, timer and wake lock. */
  const releaseAll = useCallback(() => {
    const r = internals.current;
    if (r.animationFrame) cancelAnimationFrame(r.animationFrame);
    if (r.timer) clearInterval(r.timer);
    r.stream?.getTracks().forEach((track) => track.stop());
    r.audioContext?.close().catch(() => {});
    r.wakeLock?.release().catch(() => {});
    Object.assign(r, {
      animationFrame: undefined,
      timer: undefined,
      stream: undefined,
      audioContext: undefined,
      wakeLock: null,
    });
    setLevel(0);
  }, []);

  // The browser drops the wake lock when the app goes to the background; take it again on return.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && internals.current.recorder?.state === "recording") {
        requestWakeLock();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [requestWakeLock]);

  // Leaving the page: stop everything.
  useEffect(
    () => () => {
      const recorder = internals.current.recorder;
      if (recorder) recorder.onstop = null;
      if (recorder?.state === "recording") recorder.stop();
      releaseAll();
    },
    [releaseAll],
  );

  // Free the memory of an old recording when it is replaced or discarded.
  useEffect(() => () => void (recording && URL.revokeObjectURL(recording.url)), [recording]);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setStatus("unsupported");
      return;
    }

    // Create the AudioContext immediately inside the tap: iPhones only allow this during a user gesture.
    const AudioContextClass =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    const audioContext = AudioContextClass ? new AudioContextClass() : undefined;
    internals.current.audioContext = audioContext;

    setStatus("requesting");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (error) {
      audioContext?.close().catch(() => {});
      const name = error instanceof DOMException ? error.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") setStatus("denied");
      else if (name === "NotFoundError" || name === "OverconstrainedError") setStatus("nomic");
      else setStatus("error");
      return;
    }
    internals.current.stream = stream;

    // --- Recorder ---
    const mimeType = pickMimeType();
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      const type = recorder.mimeType || mimeType || "audio/webm";
      const blob = new Blob(chunks, { type });
      setRecording({
        blob,
        url: URL.createObjectURL(blob),
        mimeType: type,
        durationMs: Date.now() - internals.current.startedAt,
      });
      setStatus("stopped");
      releaseAll();
    };
    internals.current.recorder = recorder;
    recorder.start(1000); // deliver data every second, so nothing is lost if the tab crashes late

    // --- Timer ---
    internals.current.startedAt = Date.now();
    setElapsedMs(0);
    internals.current.timer = setInterval(
      () => setElapsedMs(Date.now() - internals.current.startedAt),
      250,
    );

    // --- Level meter: loudness (RMS) of the microphone signal ---
    if (audioContext) {
      await audioContext.resume().catch(() => {});
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 1024;
      audioContext.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      const tick = () => {
        analyser.getByteTimeDomainData(samples);
        let sum = 0;
        for (const s of samples) sum += ((s - 128) / 128) ** 2;
        setLevel(Math.min(1, Math.sqrt(sum / samples.length) * 4)); // ×4 so speech fills the bar
        internals.current.animationFrame = requestAnimationFrame(tick);
      };
      tick();
    }

    requestWakeLock();
    setStatus("recording");
  }, [releaseAll, requestWakeLock]);

  const stop = useCallback(() => {
    if (internals.current.recorder?.state === "recording") internals.current.recorder.stop();
  }, []);

  const discard = useCallback(() => {
    setRecording(null);
    setElapsedMs(0);
    setStatus("idle");
  }, []);

  return { status, elapsedMs, level, recording, start, stop, discard };
}

/** 75000 → "1:15" */
export function formatDuration(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}
