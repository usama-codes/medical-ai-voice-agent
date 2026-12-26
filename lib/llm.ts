import "server-only";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const DEFAULT_MODELS = "nvidia/nemotron-3.5-lightning:free,google/gemma-4-31b-it:free,openrouter/free";

// Three attempts have to fit inside the route's 60 second limit.
const ATTEMPT_TIMEOUT_MS = 18_000;

/** Only models that OpenRouter does not charge for are ever sent. */
export function freeModels(list = process.env.LLM_MODELS || DEFAULT_MODELS) {
  const models = list
    .split(",")
    .map((model) => model.trim())
    .filter((model) => model === "openrouter/free" || model.endsWith(":free"));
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

async function attempt(model: string, messages: ChatMessage[], maxTokens: number) {
  let response: Response;
  let data;
  try {
    response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPEN_ROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: maxTokens,
        reasoning: { effort: "low" },
      }),
      signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new LlmError(`${response.status}: ${await response.text()}`, response.status);
    }
    data = await response.json();
  } catch (error) {
    if (error instanceof LlmError) throw error;
    throw new LlmError(String(error), 504);
  }

  const text: unknown = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new LlmError("Empty reply", 502);
  return text.trim();
}

/** Tries each free model in turn, so one slow or busy model does not lose the message. */
export async function complete(messages: ChatMessage[], maxTokens: number) {
  let failure = new LlmError("No model configured", 500);
  for (const model of freeModels()) {
    try {
      return await attempt(model, messages, maxTokens);
    } catch (error) {
      failure = error as LlmError;
      console.error("LLM attempt failed", model, failure.message.slice(0, 500));
      // A rejected key fails the same way for every model.
      if (failure.status === 401) break;
    }
  }
  throw failure;
}
