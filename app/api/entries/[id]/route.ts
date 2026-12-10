// GET    /api/entries/:id – one entry incl. a playable audio URL (public)
// PUT    /api/entries/:id – edit title, transcript, summary (needs PIN)
// DELETE /api/entries/:id – delete entry and its audio (needs PIN)
import { NextResponse } from "next/server";
import { getDownloadUrl } from "@vercel/blob";
import { checkPin } from "@/server/pin";
import { clip, storageError } from "@/server/http";
import { deleteEntry, getEntry, ID_PATTERN, LIMITS, playbackUrl, saveEntry } from "@/server/storage";

type Context = { params: Promise<{ id: string }> };

const notFound = () => NextResponse.json({ error: "not_found" }, { status: 404 });

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!ID_PATTERN.test(id)) return notFound();
  try {
    const entry = await getEntry(id);
    if (!entry) return notFound();
    const url = await playbackUrl(entry);
    return NextResponse.json(
      // downloadUrl = same file with ?download=1, so Vercel Blob sends it as a file to save.
      { ...entry, playbackUrl: url, downloadUrl: getDownloadUrl(url) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return storageError(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  const denied = checkPin(request);
  if (denied) return denied;

  const { id } = await params;
  if (!ID_PATTERN.test(id)) return notFound();

  const body = await request.json().catch(() => null);
  const title = clip(body?.title, LIMITS.title).trim();
  if (!title) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  try {
    const entry = await getEntry(id);
    if (!entry) return notFound();
    await saveEntry({
      ...entry,
      title,
      transcript: clip(body?.transcript, LIMITS.text),
      summary: clip(body?.summary, LIMITS.text),
      updatedAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return storageError(error);
  }
}

export async function DELETE(request: Request, { params }: Context) {
  const denied = checkPin(request);
  if (denied) return denied;

  const { id } = await params;
  if (!ID_PATTERN.test(id)) return notFound();
  try {
    const entry = await getEntry(id);
    if (!entry) return notFound();
    await deleteEntry(entry);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return storageError(error);
  }
}
