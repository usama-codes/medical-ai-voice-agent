import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/config/db";
import { SessionChatTable } from "@/config/schema";
import { getDoctor } from "@/lib/doctors";
import { MAX_NOTES_LENGTH, SESSIONS_PER_DAY, sessionsInLastDay } from "@/lib/limits";
import { ensureUser, fail, failFrom, getOwner, toConsultation } from "@/lib/server";

export async function GET() {
  try {
    const owner = await getOwner();
    if (!owner) return fail(401, "Please sign in.");

    const rows = await db
      .select()
      .from(SessionChatTable)
      .where(eq(SessionChatTable.createdBy, owner.email))
      .orderBy(desc(SessionChatTable.id));
    return NextResponse.json(rows.map(toConsultation));
  } catch (error) {
    return failFrom(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const owner = await getOwner();
    if (!owner) return fail(401, "Please sign in.");

    const body = await request.json().catch(() => null);
    const doctor = getDoctor(body?.doctorId);
    if (!doctor) return fail(400, "Choose a specialist.");
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, MAX_NOTES_LENGTH) : "";

    const existing = await db
      .select({ createdOn: SessionChatTable.createdOn })
      .from(SessionChatTable)
      .where(eq(SessionChatTable.createdBy, owner.email));
    if (sessionsInLastDay(existing.map((row) => row.createdOn)) >= SESSIONS_PER_DAY) {
      return fail(429, `You can start ${SESSIONS_PER_DAY} consultations a day. Try again tomorrow.`);
    }

    await ensureUser(owner);
    const sessionId = crypto.randomUUID();
    await db.insert(SessionChatTable).values({
      sessionId,
      createdBy: owner.email,
      notes,
      selectedDoctor: { id: doctor.id, specialist: doctor.specialist, image: doctor.image },
      createdOn: new Date().toISOString(),
    });
    return NextResponse.json({ sessionId }, { status: 201 });
  } catch (error) {
    return failFrom(error);
  }
}

export async function DELETE() {
  try {
    const owner = await getOwner();
    if (!owner) return fail(401, "Please sign in.");

    await db.delete(SessionChatTable).where(eq(SessionChatTable.createdBy, owner.email));
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return failFrom(error);
  }
}
