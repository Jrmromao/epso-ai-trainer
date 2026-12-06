// Minimal LLM client for an OpenAI-compatible chat completions API (DeepSeek by
// default). Reads config from env — no secrets in code. Server-side only.

import { PROVIDER_HEADER, type LlmProvider } from "@/lib/userKey";

interface ChatMessage {
  role: "system" | "user";
  content: string;
}

export interface LlmConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

const DEFAULT_BASE_URL = "https://api.deepseek.com";
const DEFAULT_MODEL = "deepseek-chat";
const OPENAI_BASE_URL = "https://api.openai.com/v1";
const OPENAI_DEFAULT_MODEL = "gpt-6.2-sol";

// Resolve the LLM config for one request.
//  - provider "openai"   -> OpenAI with LLM_OPEN_API_KEY (model OPENAI_MODEL, default gpt-6.2-sol).
//  - provider "deepseek" -> LLM_BASE_URL / LLM_MODEL / LLM_API_KEY (DeepSeek defaults).
//  - no provider         -> OpenAI if LLM_OPEN_API_KEY is set, else DeepSeek.
// The provider comes from the user's choice in the UI (PROVIDER_HEADER). A BYOK
// key replaces the server key for the chosen provider. It is never persisted
// or logged — it lives only for this call.
export function getLlmConfig(overrideKey?: string, provider?: LlmProvider): LlmConfig {
  const openAiKey = process.env.LLM_OPEN_API_KEY?.trim();
  const chosen: LlmProvider = provider ?? (openAiKey ? "openai" : "deepseek");
  const byok = overrideKey?.trim();

  if (chosen === "openai") {
    const apiKey = byok || openAiKey;
    if (!apiKey) throw new Error("OpenAI not configured: set LLM_OPEN_API_KEY or use your own OpenAI key");
    return {
      baseUrl: OPENAI_BASE_URL,
      apiKey,
      model: process.env.OPENAI_MODEL?.trim() || OPENAI_DEFAULT_MODEL,
    };
  }
  const apiKey = byok || process.env.LLM_API_KEY;
  if (!apiKey) throw new Error("DeepSeek not configured: set LLM_API_KEY or use your own DeepSeek key");
  return {
    baseUrl: process.env.LLM_BASE_URL ?? DEFAULT_BASE_URL,
    apiKey,
    model: process.env.LLM_MODEL ?? DEFAULT_MODEL,
  };
}

// Read the user's provider choice from the request header. Anything else -> undefined (server default).
export function providerFromRequest(req: Request): LlmProvider | undefined {
  const v = req.headers.get(PROVIDER_HEADER)?.trim().toLowerCase();
  return v === "openai" || v === "deepseek" ? v : undefined;
}

// Calls the chat completions endpoint and returns the raw assistant text.
// Requests JSON output; callers must still validate the shape.
export async function chatJson(
  messages: ChatMessage[],
  config: LlmConfig = getLlmConfig(),
): Promise<string> {
  const res = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      // OpenAI's current models accept only the default temperature (1) and
      // reject any other value with a 400, so send it to other providers only.
      ...(config.baseUrl === OPENAI_BASE_URL ? {} : { temperature: 0.4 }),
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`LLM request failed: ${res.status} ${body.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("LLM returned empty content");
  }
  return content;
}
