import { describe, expect, it } from "vitest";
import { parseReport, toTurns } from "@/lib/consultation";
import { suggestDoctors } from "@/lib/doctors";
import { sessionsInLastDay } from "@/lib/limits";
import { freeModels } from "@/lib/llm";
import { looksLikeEmergency } from "@/lib/safety";

describe("free models", () => {
  it("drops paid models", () => {
    expect(freeModels("openai/gpt-4, google/gemma-4-31b-it:free")).toEqual([
      "google/gemma-4-31b-it:free",
    ]);
  });

  it("falls back to free defaults when only paid models are configured", () => {
    const models = freeModels("openai/gpt-4");
    expect(models.length).toBeGreaterThan(0);
    expect(models.every((model) => model.endsWith(":free") || model === "openrouter/free")).toBe(true);
  });
});

describe("specialist suggestions", () => {
  it("ranks a matching specialist first and keeps the General Physician", () => {
    const names = suggestDoctors("itchy rash on my skin").map((doctor) => doctor.specialist);
    expect(names).toEqual(["Dermatologist", "General Physician"]);
  });

  it("matches whole words only", () => {
    // "appearance" contains "ear" but is not about ears.
    expect(suggestDoctors("my appearance").map((doctor) => doctor.specialist)).toEqual([
      "General Physician",
    ]);
  });
});

describe("reports", () => {
  it("reads JSON wrapped in a code fence and normalises it", () => {
    const report = parseReport(
      '```json\n{"chiefComplaint":"Headache","severity":"Moderate","symptoms":["headache",3],"medicationsMentioned":["paracetamol"]}\n```'
    );
    expect(report).toMatchObject({
      chiefComplaint: "Headache",
      severity: "moderate",
      symptoms: ["headache"],
      medicationsMentioned: ["paracetamol"],
      recommendations: [],
    });
  });

  it("rejects a reply with no JSON", () => {
    expect(() => parseReport("I cannot help")).toThrow();
  });

  it("ignores malformed transcript entries", () => {
    expect(toTurns([{ role: "system", text: "x" }, { role: "user", text: "hi" }, null])).toEqual([
      { role: "user", text: "hi" },
    ]);
  });
});

describe("limits and safety", () => {
  it("counts only the last 24 hours, in old and new date formats", () => {
    const now = Date.parse("2026-12-26T12:00:00Z");
    const dates = ["2026-12-26T00:00:00Z", new Date("2026-12-25T13:00:00Z").toString(), "2026-12-01T00:00:00Z", null];
    expect(sessionsInLastDay(dates, now)).toBe(2);
  });

  it("spots emergencies without flagging ordinary complaints", () => {
    expect(looksLikeEmergency("I have crushing chest pain")).toBe(true);
    expect(looksLikeEmergency("I want to end my life")).toBe(true);
    expect(looksLikeEmergency("my knee hurts when I climb stairs")).toBe(false);
  });
});
