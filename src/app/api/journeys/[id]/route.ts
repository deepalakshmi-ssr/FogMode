import { NextResponse } from "next/server";
import { removeJourney } from "@/lib/db";

export const runtime = "nodejs";
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try { await removeJourney(id); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ error: "Could not delete journey." }, { status: 500 }); }
}
