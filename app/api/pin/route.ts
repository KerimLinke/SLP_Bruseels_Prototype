// POST /api/pin – lets the browser check a PIN before showing the edit form.
import { NextResponse } from "next/server";
import { checkPin } from "@/server/pin";

export async function POST(request: Request) {
  return checkPin(request) ?? NextResponse.json({ ok: true });
}
