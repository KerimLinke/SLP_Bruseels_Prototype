// Server-only: checks the edit PIN sent by the browser in the "x-edit-pin" header.
// The real PIN lives only in the EDIT_PIN environment variable and never reaches the client.
import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

export const PIN_HEADER = "x-edit-pin";

const hash = (value: string) => createHash("sha256").update(value).digest();

/** Returns an error response if the PIN is missing/wrong, or null if it is correct. */
export function checkPin(request: Request): NextResponse | null {
  const expected = process.env.EDIT_PIN;
  if (!expected) {
    return NextResponse.json({ error: "pin_not_configured" }, { status: 500 });
  }
  const given = request.headers.get(PIN_HEADER) ?? "";
  // Compare hashes in constant time so the response time doesn't leak the PIN.
  if (!timingSafeEqual(hash(given), hash(expected))) {
    return NextResponse.json({ error: "wrong_pin" }, { status: 401 });
  }
  return null;
}
