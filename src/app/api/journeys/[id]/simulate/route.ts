import { NextResponse } from "next/server";
import { z } from "zod";
import { updateDelay } from "@/lib/db";

export const runtime = "nodejs";
const schema = z.object({ delayMinutes: z.number().int().min(0).max(240) });
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid delay value." }, { status: 400 });
    const updated = await updateDelay(id, parsed.data.delayMinutes);
    if (!updated) return NextResponse.json({ error: "Journey not found." }, { status: 404 });
    return NextResponse.json(updated);
  } catch { return NextResponse.json({ error: "Could not update journey." }, { status: 500 }); }
}
