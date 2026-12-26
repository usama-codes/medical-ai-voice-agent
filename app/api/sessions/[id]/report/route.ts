import { NextRequest, NextResponse } from "next/server";
import { db } from "@/config/db";
import { SessionChatTable } from "@/config/schema";
import { normaliseReport, parseReport, reportPrompt, toTurns } from "@/lib/consultation";
import { complete } from "@/lib/llm";
import { fail, failFrom, findSession, getOwner, ownedBy, toConsultation } from "@/lib/server";

// Writing the whole summary takes far longer than a chat reply.
export const maxDuration = 180;

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const owner = await getOwner();
    if (!owner) return fail(401, "Please sign in.");

    const { id } = await params;
    const row = await findSession(id, owner.email);
    if (!row) return fail(404, "Consultation not found.");
    // A report is generated once, which also keeps the free quota from being spent twice.
    if (row.report) return NextResponse.json(normaliseReport(row.report));

    const turns = toTurns(row.conversation);
    if (!turns.length) return fail(400, "There is nothing to summarise yet.");

    const { specialist } = toConsultation(row);
    const report = await complete(reportPrompt(specialist, row.notes ?? "", turns), 2000, {
      timeoutMs: 55_000,
      parse: parseReport,
    });
    await db.update(SessionChatTable).set({ report }).where(ownedBy(id, owner.email));
    return NextResponse.json(report);
  } catch (error) {
    return failFrom(error);
  }
}
