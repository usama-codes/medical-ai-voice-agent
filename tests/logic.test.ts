import { afterEach, describe, expect, it, vi } from "vitest";
import { parseReport, toTurns } from "@/lib/consultation";
import { suggestDoctors } from "@/lib/doctors";
import { sessionsInLastDay } from "@/lib/limits";
import { complete, freeModels, targets } from "@/lib/llm";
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

describe("providers", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("uses Groq first only when its key is set", () => {
    vi.stubEnv("GROQ_API_KEY", "");
    expect(targets().every((target) => target.url.includes("openrouter"))).toBe(true);
    vi.stubEnv("GROQ_API_KEY", "key");
    expect(targets()[0].url).toContain("api.groq.com");
    expect(targets().at(-1)?.url).toContain("openrouter");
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

describe("model fallback", () => {
  afterEach(() => vi.unstubAllGlobals());

  const reply = (content: string) => Response.json({ choices: [{ message: { content } }] });

  it("moves on when a model times out or returns nothing", async () => {
    const fetch = vi
      .fn()
      .mockRejectedValueOnce(new DOMException("timed out", "TimeoutError"))
      .mockResolvedValueOnce(reply(""))
      .mockResolvedValueOnce(reply("How long has it hurt?"));
    vi.stubGlobal("fetch", fetch);
    await expect(complete([], 10)).resolves.toBe("How long has it hurt?");
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it("moves on when a reply cannot be parsed", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(reply("Sorry, I cannot do that."))
      .mockResolvedValueOnce(reply('{"summary":"Sore knee"}'));
    vi.stubGlobal("fetch", fetch);
    await expect(complete([], 10, { parse: parseReport })).resolves.toMatchObject({
      summary: "Sore knee",
    });
  });

  it("stops at once when the key is rejected", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response("bad key", { status: 401 }));
    vi.stubGlobal("fetch", fetch);
    await expect(complete([], 10)).rejects.toMatchObject({ status: 401 });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
