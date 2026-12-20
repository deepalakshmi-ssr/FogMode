import { NextResponse } from "next/server";
import { z } from "zod";
import { createJourney, listJourneys } from "@/lib/db";

export const runtime = "nodejs";
const schema = z.object({
  name: z.string().min(2).max(80),
  origin: z.string().min(2).max(80),
  destination: z.string().min(2).max(80),
  firstTrain: z.string().min(2).max(80),
  secondTrain: z.string().min(2).max(80),
  arrivalTime: z.string().min(1),
  departureTime: z.string().min(1),
  bufferMinutes: z.number().int().min(1).max(300)
});
export async function GET() {
  try { return NextResponse.json(await listJourneys()); }
  catch { return NextResponse.json({ error: "Could not load journeys." }, { status: 500 }); }
}
export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please complete all journey fields." }, { status: 400 });
    return NextResponse.json(await createJourney(parsed.data), { status: 201 });
  } catch { return NextResponse.json({ error: "Could not save journey." }, { status: 500 }); }
}
