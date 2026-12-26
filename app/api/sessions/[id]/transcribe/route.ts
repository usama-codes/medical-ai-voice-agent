import { NextRequest, NextResponse } from "next/server";
import { fail, failFrom, findSession, getOwner } from "@/lib/server";
import { transcribe } from "@/lib/transcribe";

export const maxDuration = 60;

const MAX_AUDIO_BYTES = 2_000_000;

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const owner = await getOwner();
    if (!owner) return fail(401, "Please sign in.");
    if (!process.env.GROQ_API_KEY) return fail(503, "Voice input is not set up. You can type instead.");

    const row = await findSession((await params).id, owner.email);
    if (!row) return fail(404, "Consultation not found.");
    if (row.report) return fail(409, "This consultation has ended.");

    const audio = (await request.formData().catch(() => null))?.get("audio");
    if (!(audio instanceof Blob) || !audio.size) return fail(400, "No audio was received.");
    if (audio.size > MAX_AUDIO_BYTES) return fail(413, "That recording is too long.");

    return NextResponse.json({ text: await transcribe(audio) });
  } catch (error) {
    return failFrom(error);
  }
}
