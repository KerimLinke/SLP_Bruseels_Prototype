import { NextResponse } from "next/server";

/** Logs the real error on the server and sends a generic one to the browser. */
export function storageError(error: unknown) {
  console.error("[storage]", error);
  return NextResponse.json({ error: "storage_error" }, { status: 500 });
}

export const clip = (value: unknown, max: number) =>
  typeof value === "string" ? value.slice(0, max) : "";
