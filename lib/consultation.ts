import type { ChatMessage } from "./llm";
import type { Doctor } from "./doctors";

export type Turn = { role: "user" | "assistant"; text: string };

export type Report = {
  chiefComplaint: string;
  summary: string;
  symptoms: string[];
  duration: string;
  severity: "mild" | "moderate" | "severe" | "not assessed";
  medicationsMentioned: string[];
  recommendations: string[];
};

export type Consultation = {
  sessionId: string;
  notes: string;
  createdOn: string;
  specialist: string;
  image: string | null;
  conversation: Turn[];
  report: Report | null;
};

export function chatPrompt(doctor: Doctor, notes: string, turns: Turn[]): ChatMessage[] {
  const system = [
    `You are an AI ${doctor.specialist} in an educational health assistant. You are not a real doctor.`,
    doctor.focus,
    "Reply in one to three short sentences of plain spoken English, with no markdown, and ask one question at a time.",
    "Give general information only. Never state a definite diagnosis, never prescribe, and never give dosages for prescription medicine.",
    "Tell the person to see a qualified clinician when symptoms are severe, persistent or worsening.",
    "If there are signs of an emergency, tell them to contact emergency services immediately.",
    notes ? `What the person wrote before starting: ${notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return [
    { role: "system", content: system },
    ...turns.map((turn) => ({ role: turn.role, content: turn.text })),
  ];
}

export function reportPrompt(specialist: string, notes: string, turns: Turn[]): ChatMessage[] {
  const system = [
    "You summarise a conversation between a person and an AI health assistant.",
    "Return only one JSON object with exactly these keys:",
    '"chiefComplaint": one sentence,',
    '"summary": two or three sentences,',
    '"symptoms": array of strings,',
    '"duration": string,',
    '"severity": "mild", "moderate" or "severe",',
    '"medicationsMentioned": array of strings,',
    '"recommendations": array of strings.',
    "Use only what was said. Do not invent symptoms or diagnoses.",
  ].join("\n");

  const transcript = turns
    .map((turn) => `${turn.role === "user" ? "Person" : specialist}: ${turn.text}`)
    .join("\n");

  return [
    { role: "system", content: system },
    { role: "user", content: `Initial note: ${notes || "none"}\n\n${transcript}` },
  ];
}

const text = (value: unknown, fallback: string) =>
  typeof value === "string" && value.trim() ? value.trim() : fallback;

const list = (value: unknown) =>
  (Array.isArray(value) ? value : [])
    .filter((item): item is string => typeof item === "string" && item.trim() !== "")
    .map((item) => item.trim());

/** Accepts model output with code fences or chatter around the JSON object. */
export function parseReport(raw: string): Report {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end < start) throw new Error("No JSON object in report");
  return normaliseReport(JSON.parse(raw.slice(start, end + 1)));
}

/** Also used on stored reports, including ones saved by earlier versions. */
export function normaliseReport(data: unknown): Report {
  const value = (data ?? {}) as Record<string, unknown>;
  const severity = text(value.severity, "").toLowerCase();
  return {
    chiefComplaint: text(value.chiefComplaint, "Not recorded"),
    summary: text(value.summary, "No summary available."),
    symptoms: list(value.symptoms),
    duration: text(value.duration, "Not specified"),
    severity:
      severity === "mild" || severity === "moderate" || severity === "severe"
        ? severity
        : "not assessed",
    medicationsMentioned: list(value.medicationsMentioned),
    recommendations: list(value.recommendations),
  };
}

export function toTurns(data: unknown): Turn[] {
  if (!Array.isArray(data)) return [];
  return data.flatMap((item) =>
    item && typeof item.text === "string" && (item.role === "user" || item.role === "assistant")
      ? [{ role: item.role, text: item.text } as Turn]
      : []
  );
}
