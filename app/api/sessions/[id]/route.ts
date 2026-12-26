import { NextRequest, NextResponse } from "next/server";
import { db } from "@/config/db";
import { SessionChatTable } from "@/config/schema";
import { fail, failFrom, findSession, getOwner, ownedBy, toConsultation } from "@/lib/server";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  try {
    const owner = await getOwner();
    if (!owner) return fail(401, "Please sign in.");

    const row = await findSession((await params).id, owner.email);
    if (!row) return fail(404, "Consultation not found.");
    return NextResponse.json({
      ...toConsultation(row),
      voiceInput: Boolean(process.env.GROQ_API_KEY),
    });
  } catch (error) {
    return failFrom(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const owner = await getOwner();
    if (!owner) return fail(401, "Please sign in.");

    await db.delete(SessionChatTable).where(ownedBy((await params).id, owner.email));
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return failFrom(error);
  }
}
