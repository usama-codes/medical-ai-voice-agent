import "server-only";

import { currentUser } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { SessionChatTable, usersTable } from "@/config/schema";
import { normaliseReport, toTurns, type Consultation } from "./consultation";
import { LlmError } from "./llm";

export type Owner = { email: string; name: string };

export async function getOwner(): Promise<Owner | null> {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  return email ? { email, name: user.fullName || email.split("@")[0] } : null;
}

export async function ensureUser(owner: Owner) {
  await db.insert(usersTable).values(owner).onConflictDoNothing({ target: usersTable.email });
}

/** Matches a session only when it belongs to the signed-in user. */
export function ownedBy(sessionId: string, email: string) {
  return and(eq(SessionChatTable.sessionId, sessionId), eq(SessionChatTable.createdBy, email));
}

export async function findSession(sessionId: string, email: string) {
  const [row] = await db.select().from(SessionChatTable).where(ownedBy(sessionId, email));
  return row;
}

export function toConsultation(row: typeof SessionChatTable.$inferSelect): Consultation {
  const doctor = (row.selectedDoctor ?? {}) as { specialist?: string; image?: string };
  return {
    sessionId: row.sessionId,
    notes: row.notes ?? "",
    createdOn: row.createdOn ?? "",
    specialist: doctor.specialist ?? "General Physician",
    // Older rows point at images that have since been replaced.
    image: doctor.image?.replace(/\.png$/, ".webp") ?? null,
    conversation: toTurns(row.conversation),
    report: row.report ? normaliseReport(row.report) : null,
  };
}

export function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

export function failFrom(error: unknown) {
  if (error instanceof LlmError && error.status === 429) {
    return fail(429, "The free AI service has reached its limit. Please try again later.");
  }
  if (error instanceof LlmError) {
    return fail(502, `The AI service did not answer (code ${error.status}). Please try again.`);
  }
  console.error(error);
  return fail(500, "Something went wrong. Please try again.");
}
