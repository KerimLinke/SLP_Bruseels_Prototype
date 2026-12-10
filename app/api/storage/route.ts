// GET /api/storage – tells the browser whether the Blob store is public or private
// (the client upload needs to know).
import { NextResponse } from "next/server";
import { getStoreAccess } from "@/server/storage";
import { storageError } from "@/server/http";

export async function GET() {
  try {
    return NextResponse.json({ access: await getStoreAccess() });
  } catch (error) {
    return storageError(error);
  }
}
