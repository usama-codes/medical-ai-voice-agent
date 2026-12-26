import "server-only";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const DEFAULT_MODELS = "nvidia/nemotron-3.5-lightning:free,google/gemma-4-31b-it:free,openrouter/free";

// Every attempt has to fit inside the calling route's maxDuration.
const CHAT_TIMEOUT_MS = 18_000;

// Groq counts its free limits per model, so each extra model adds headroom.
const GROQ_MODELS = ["openai/gpt-oss-20b", "openai/gpt-oss-120b", "qwen/qwen3.8-27b"];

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

type Target = { url: string; key: string | undefined; model: string; extra: object };

/** Groq first when it is configured, because it is much faster, then OpenRouter. */
export function targets(): Target[] {
  const groq = process.env.GROQ_API_KEY
    ? GROQ_MODELS.map((model) => ({
        url: "https://api.groq.com/openai/v1/chat/completions",
        key: process.env.GROQ_API_KEY,
        model,
        extra: { reasoning_effort: model.startsWith("qwen/") ? "none" : "low" },
      }))
    : [];
  const openRouter = freeModels().map((model) => ({
    url: "https://openrouter.ai/api/v1/chat/completions",
    key: process.env.OPEN_ROUTER_API_KEY,
    model,
    extra: { reasoning: { effort: "low" } },
  }));
  return [...groq, ...openRouter];
}

async function attempt(target: Target, messages: ChatMessage[], maxTokens: number, timeoutMs: number) {
  let response: Response;
  let data;
  try {
    response = await fetch(target.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${target.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: target.model, messages, max_tokens: maxTokens, ...target.extra }),
      signal: AbortSignal.timeout(timeoutMs),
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

/**
 * Tries each free model in turn, so one slow or busy model does not lose the message.
 * A reply that `parse` rejects counts as a failure too.
 */
export async function complete<T = string>(
  messages: ChatMessage[],
  maxTokens: number,
  { timeoutMs = CHAT_TIMEOUT_MS, parse = (text: string) => text as T } = {}
): Promise<T> {
  let failure = new LlmError("No model configured", 500);
  const rejectedKeys = new Set<string | undefined>();
  for (const target of targets()) {
    // A rejected key fails the same way for every model behind it.
    if (rejectedKeys.has(target.key)) continue;
    try {
      const text = await attempt(target, messages, maxTokens, timeoutMs);
      try {
        return parse(text);
      } catch (error) {
        throw new LlmError(`Unusable reply: ${error}`, 502);
      }
    } catch (error) {
      failure = error as LlmError;
      console.error("LLM attempt failed", target.model, failure.message.slice(0, 500));
      if (failure.status === 401) rejectedKeys.add(target.key);
    }
  }
  throw failure;
}
