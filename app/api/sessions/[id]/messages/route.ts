import { NextRequest, NextResponse } from "next/server";
import { db } from "@/config/db";
import { SessionChatTable } from "@/config/schema";
import { chatPrompt, toTurns, type Turn } from "@/lib/consultation";
import { getDoctor } from "@/lib/doctors";
import { MAX_MESSAGE_LENGTH, TURNS_PER_SESSION } from "@/lib/limits";
import { complete } from "@/lib/llm";
import { EMERGENCY_REPLY, looksLikeEmergency } from "@/lib/safety";
import { fail, failFrom, findSession, getOwner, ownedBy } from "@/lib/server";

export const maxDuration = 150;

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const owner = await getOwner();
    if (!owner) return fail(401, "Please sign in.");

    const body = await request.json().catch(() => null);
    const message = typeof body?.text === "string" ? body.text.trim() : "";
    if (!message) return fail(400, "Say or type something first.");
    if (message.length > MAX_MESSAGE_LENGTH) return fail(400, "That message is too long.");

    const { id } = await params;
    const row = await findSession(id, owner.email);
    if (!row) return fail(404, "Consultation not found.");
    if (row.report) return fail(409, "This consultation has ended.");

    // The transcript lives on the server, so the client cannot rewrite it.
    const turns: Turn[] = [...toTurns(row.conversation), { role: "user", text: message }];
    if (turns.filter((turn) => turn.role === "user").length > TURNS_PER_SESSION) {
      return fail(429, "This consultation has reached its message limit. End it to get your summary.");
    }

    const emergency = looksLikeEmergency(message);
    const doctorId = (row.selectedDoctor as { id?: number } | null)?.id;
    const doctor = getDoctor(doctorId) ?? getDoctor(1)!;
    const reply = emergency
      ? EMERGENCY_REPLY
      : await complete(chatPrompt(doctor, row.notes ?? "", turns), 1000);

    turns.push({ role: "assistant", text: reply });
    await db.update(SessionChatTable).set({ conversation: turns }).where(ownedBy(id, owner.email));
    return NextResponse.json({ reply, emergency });
  } catch (error) {
    return failFrom(error);
  }
}
