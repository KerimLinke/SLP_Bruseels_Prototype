// GET  /api/entries – list all entries (public)
// POST /api/entries – create an entry after the audio was uploaded (needs PIN)
import { NextResponse } from "next/server";
import { checkPin } from "@/server/pin";
import { clip, storageError } from "@/server/http";
import {
  AUDIO_CONTENT_TYPES,
  AUDIO_PATHNAME_PATTERN,
  ID_PATTERN,
  LIMITS,
  listEntries,
  saveEntry,
  type Entry,
} from "@/server/storage";

export async function GET() {
  try {
    const entries = await listEntries();
    // The list only needs the basics; transcript and summary are loaded on the entry page.
    return NextResponse.json(
      entries.map(({ id, title, createdAt }) => ({ id, title, createdAt })),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return storageError(error);
  }
}

export async function POST(request: Request) {
  const denied = checkPin(request);
  if (denied) return denied;

  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "");
  const audioPathname = String(body?.audioPathname ?? "");
  const audioUrl = String(body?.audioUrl ?? "");
  const audioContentType = String(body?.audioContentType ?? "");
  const title = clip(body?.title, LIMITS.title).trim();

  const valid =
    ID_PATTERN.test(id) &&
    AUDIO_PATHNAME_PATTERN.test(audioPathname) &&
    audioPathname.startsWith(`audio/${id}.`) &&
    audioUrl.startsWith("https://") &&
    audioUrl.includes(".blob.vercel-storage.com/") &&
    AUDIO_CONTENT_TYPES.includes(audioContentType) &&
    title.length > 0;
  if (!valid) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const now = new Date().toISOString();
  const entry: Entry = {
    id,
    title,
    createdAt: now,
    updatedAt: now,
    audioUrl,
    audioPathname,
    audioContentType,
    transcript: "",
    summary: "",
  };

  try {
    await saveEntry(entry);
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    return storageError(error);
  }
}
