import "server-only";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const DEFAULT_MODELS = "google/gemma-4-31b-it:free,google/gemma-4-26b-a4b-it:free,openrouter/free";

/** Only models that OpenRouter does not charge for are ever sent. */
export function freeModels(list = process.env.LLM_MODELS || DEFAULT_MODELS) {
  const models = list
    .split(",")
    .map((model) => model.trim())
    .filter((model) => model === "openrouter/free" || model.endsWith(":free"));
  // OpenRouter accepts at most three entries in its fallback list.
  return (models.length ? models : DEFAULT_MODELS.split(",")).slice(0, 3);
}

export class LlmError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

export async function complete(messages: ChatMessage[], maxTokens: number) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPEN_ROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ models: freeModels(), messages, max_tokens: maxTokens }),
    signal: AbortSignal.timeout(45_000),
  });

  if (!response.ok) {
    console.error("LLM request failed", response.status, await response.text());
    throw new LlmError("LLM request failed", response.status);
  }

  const data = await response.json();
  const text: unknown = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new LlmError("Empty LLM reply", 502);
  return text.trim();
}
