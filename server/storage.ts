// Server-only: reads and writes library entries in Vercel Blob.
//
// Authentication: on Vercel the SDK uses OIDC automatically
// (VERCEL_OIDC_TOKEN is provided per request + BLOB_STORE_ID from the connected store).
// No BLOB_READ_WRITE_TOKEN is needed.
//
// Layout in the store:
//   audio/<id>.<ext>                 the recording
//   entries/<id>/<timestamp>.json    the entry; every save writes a NEW file and removes the
//                                    old ones, so readers never get a stale CDN-cached version.
import { del, get, issueSignedToken, list, presignUrl, put } from "@vercel/blob";

export type Access = "public" | "private";

export type Entry = {
  id: string;
  title: string;
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
  audioUrl: string;
  audioPathname: string;
  audioContentType: string;
  transcript: string; // plain text
  summary: string; // markdown
};

export const ID_PATTERN = /^[a-z0-9-]{4,64}$/;
export const AUDIO_PATHNAME_PATTERN = /^audio\/[a-z0-9-]{4,64}\.(m4a|mp4|webm|ogg|mp3|aac|wav)$/;
export const AUDIO_CONTENT_TYPES = [
  "audio/mp4",
  "audio/webm",
  "audio/ogg",
  "audio/mpeg",
  "audio/aac",
  "audio/wav",
  "audio/x-m4a",
];
export const MAX_AUDIO_BYTES = 500 * 1024 * 1024; // 500 MB ≈ several hours of speech
export const LIMITS = { title: 120, text: 50_000 };

// ---------------------------------------------------------------------------
// Public or private store?
// A Blob store is created as either public or private, and every call must say which.
// We detect it once (or you can force it with the BLOB_ACCESS env var).
// ---------------------------------------------------------------------------
let cachedAccess: Access | null = null;
const MARKER_PATHNAME = "_meta/store-check.txt";

export async function getStoreAccess(): Promise<Access> {
  if (cachedAccess) return cachedAccess;

  const fromEnv = process.env.BLOB_ACCESS;
  if (fromEnv === "public" || fromEnv === "private") return (cachedAccess = fromEnv);

  // Blob URLs look like https://<store>.<public|private>.blob.vercel-storage.com/...
  const { blobs } = await list({ limit: 1 });
  const match = blobs[0]?.url.match(/\.(public|private)\.blob\./);
  if (match) return (cachedAccess = match[1] as Access);

  // Empty store: write a tiny marker file. A private store rejects public writes.
  try {
    await put(MARKER_PATHNAME, "ok", { access: "public", allowOverwrite: true });
    cachedAccess = "public";
  } catch {
    await put(MARKER_PATHNAME, "ok", { access: "private", allowOverwrite: true });
    cachedAccess = "private";
  }
  return cachedAccess;
}

// ---------------------------------------------------------------------------
// Entries
// ---------------------------------------------------------------------------

/** Lists all blobs under a prefix (the API returns max 1000 per page). */
async function listAll(prefix: string) {
  const all = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    all.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return all;
}

/** Timestamp in "entries/<id>/<timestamp>.json" – higher = newer. */
const versionOf = (pathname: string) => Number(pathname.split("/").pop()?.replace(".json", "")) || 0;

async function readJson(url: string): Promise<Entry | null> {
  const result = await get(url, { access: await getStoreAccess() });
  if (!result || result.statusCode !== 200) return null;
  return JSON.parse(await new Response(result.stream).text()) as Entry;
}

export async function listEntries(): Promise<Entry[]> {
  const blobs = await listAll("entries/");

  // Keep only the newest JSON file per entry id.
  const newest = new Map<string, (typeof blobs)[number]>();
  for (const blob of blobs) {
    const id = blob.pathname.split("/")[1];
    const current = newest.get(id);
    if (!current || versionOf(blob.pathname) > versionOf(current.pathname)) newest.set(id, blob);
  }

  const entries = await Promise.all([...newest.values()].map((b) => readJson(b.url)));
  return entries
    .filter((e): e is Entry => e !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // newest first
}

export async function getEntry(id: string): Promise<Entry | null> {
  const blobs = await listAll(`entries/${id}/`);
  if (blobs.length === 0) return null;
  const latest = blobs.reduce((a, b) => (versionOf(b.pathname) > versionOf(a.pathname) ? b : a));
  return readJson(latest.url);
}

export async function saveEntry(entry: Entry): Promise<void> {
  const access = await getStoreAccess();
  const old = await listAll(`entries/${entry.id}/`);
  await put(`entries/${entry.id}/${Date.now()}.json`, JSON.stringify(entry), {
    access,
    contentType: "application/json",
    addRandomSuffix: false,
  });
  if (old.length > 0) await del(old.map((b) => b.url));
}

export async function deleteEntry(entry: Entry): Promise<void> {
  const files = await listAll(`entries/${entry.id}/`);
  await del([...files.map((b) => b.url), entry.audioUrl]);
}

/**
 * URL the browser can play. Public store: the normal blob URL.
 * Private store: a short-lived signed URL (valid ~1 hour; reloading the page makes a new one).
 */
export async function playbackUrl(entry: Entry): Promise<string> {
  if ((await getStoreAccess()) === "public") return entry.audioUrl;
  const token = await issueSignedToken({ pathname: entry.audioPathname, operations: ["get"] });
  const { presignedUrl } = await presignUrl(token, {
    operation: "get",
    pathname: entry.audioPathname,
    access: "private",
  });
  return presignedUrl;
}
