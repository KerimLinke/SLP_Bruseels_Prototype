// POST /api/upload – step 1 of a client upload.
// The browser asks for permission to upload one audio file; we check the PIN and answer
// with a short-lived presigned URL. The audio then goes straight from the phone to
// Vercel Blob, so large recordings don't pass through (and aren't limited by) our server.
import { NextResponse } from "next/server";
import {
  handleUploadPresigned,
  type HandleUploadPresignedBody,
} from "@vercel/blob/client";
import { issueSignedToken } from "@vercel/blob";
import { checkPin } from "@/server/pin";
import { AUDIO_CONTENT_TYPES, AUDIO_PATHNAME_PATTERN, MAX_AUDIO_BYTES } from "@/server/storage";
import { storageError } from "@/server/http";

export async function POST(request: Request) {
  const denied = checkPin(request);
  if (denied) return denied;

  let body: HandleUploadPresignedBody;
  try {
    body = (await request.json()) as HandleUploadPresignedBody;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  try {
    const result = await handleUploadPresigned({
      body,
      request,
      getSignedToken: async (pathname) => {
        if (!AUDIO_PATHNAME_PATTERN.test(pathname)) throw new Error(`Invalid pathname: ${pathname}`);
        // The token only allows uploading this one file, audio only, up to the size limit.
        const token = await issueSignedToken({
          pathname,
          operations: ["put"],
          allowedContentTypes: AUDIO_CONTENT_TYPES,
          maximumSizeInBytes: MAX_AUDIO_BYTES,
        });
        // Keep the exact filename we asked for (no random suffix), so the entry can point to it.
        return { token, urlOptions: { addRandomSuffix: false } };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return storageError(error);
  }
}
