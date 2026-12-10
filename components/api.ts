// Small helpers for talking to our own API routes from the browser.
import type { Messages } from "./LanguageProvider";

const PIN_KEY = "editPin";

// The PIN is kept in sessionStorage: remembered until the browser tab is closed.
export const pinStore = {
  get: () => (typeof window === "undefined" ? null : window.sessionStorage.getItem(PIN_KEY)),
  set: (pin: string) => window.sessionStorage.setItem(PIN_KEY, pin),
  clear: () => window.sessionStorage.removeItem(PIN_KEY),
};

export class ApiError extends Error {
  constructor(
    public code: string,
    public status: number,
  ) {
    super(code);
  }
}

/** fetch() wrapper: sends JSON, adds the PIN header if given, throws ApiError on failure. */
export async function api<T>(
  url: string,
  options: { method?: string; body?: unknown; pin?: string } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["content-type"] = "application/json";
  if (options.pin) headers["x-edit-pin"] = options.pin;

  const res = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // A wrong PIN means the remembered one is outdated – forget it so we ask again.
    if (data.error === "wrong_pin") pinStore.clear();
    throw new ApiError(data.error ?? "unknown", res.status);
  }
  return data as T;
}

export const isWrongPin = (error: unknown) => error instanceof ApiError && error.code === "wrong_pin";

/** Turns an error into a translated message. */
export function errorMessage(error: unknown, t: Messages, fallback: string) {
  if (error instanceof ApiError) {
    if (error.code === "wrong_pin") return t.pin.wrong;
    if (error.code === "pin_not_configured") return t.common.errorPinNotConfigured;
  }
  return fallback;
}

// Types returned by the API (mirror server/storage.ts).
export type EntrySummary = { id: string; title: string; createdAt: string };
export type EntryDetail = EntrySummary & {
  updatedAt: string;
  audioUrl: string;
  playbackUrl: string;
  downloadUrl: string;
  transcript: string;
  summary: string;
};
