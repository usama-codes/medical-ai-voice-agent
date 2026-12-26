import "server-only";

import { LlmError } from "./llm";

const MODELS = ["whisper-large-v3-turbo", "whisper-large-v3"];

export async function transcribe(audio: Blob) {
  const extension = audio.type.includes("mp4") ? "mp4" : audio.type.includes("ogg") ? "ogg" : "webm";
  let failure = new LlmError("Transcription failed", 502);

  for (const model of MODELS) {
    const form = new FormData();
    form.append("file", audio, `speech.${extension}`);
    form.append("model", model);
    form.append("language", "en");
    try {
      const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        body: form,
        signal: AbortSignal.timeout(25_000),
      });
      if (!response.ok) {
        throw new LlmError(`${response.status}: ${await response.text()}`, response.status);
      }
      const { text } = await response.json();
      return String(text ?? "").trim();
    } catch (error) {
      failure = error instanceof LlmError ? error : new LlmError(String(error), 504);
      console.error("Transcription attempt failed", model, failure.message.slice(0, 500));
    }
  }
  throw failure;
}
