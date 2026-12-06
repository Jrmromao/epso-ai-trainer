// Client-side BYOK (Bring Your Own Key) store. The user's own LLM keys are held
// in the browser only and are NEVER sent anywhere except as a per-request header
// to our own API routes, which forward them to the LLM for that single call.
// They are never persisted server-side.
//
// One key per provider (DeepSeek, OpenAI). Two storage tiers, user's choice:
//   - sessionStorage (default): cleared when the tab closes. Safest.
//   - localStorage (opt-in "remember on this device"): survives restarts so the
//     key need not be re-entered each session. Plaintext, same-origin only —
//     no more/less secure than sessionStorage, just persistent. Opt-in by design.
// Neither tier encrypts the key: browser storage has no secret at rest, and any
// self-encryption would need its own key stored in the same browser (theatre on
// a single private device). The honest control is opt-in + easy forget.

export type LlmProvider = "deepseek" | "openai";

// "epso_byok" is the original (DeepSeek) slot — kept so existing saved keys still work.
const STORAGE_KEYS: Record<LlmProvider, string> = {
  deepseek: "epso_byok",
  openai: "epso_byok_openai",
};
const HEADER = "x-llm-key";
export const BYOK_HEADER = HEADER;
export const PROVIDER_HEADER = "x-llm-provider";
const PROVIDER_STORAGE_KEY = "epso_llm_provider";

function session(): Storage | null {
  return typeof window === "undefined" ? null : window.sessionStorage;
}

function local(): Storage | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

// Read precedence: a remembered (localStorage) key wins, else the session key.
export function getUserKey(provider: LlmProvider = "deepseek"): string {
  const k = STORAGE_KEYS[provider];
  return local()?.getItem(k)?.trim() || session()?.getItem(k)?.trim() || "";
}

// Store the key. remember=true persists across sessions (localStorage);
// remember=false keeps it to the current tab (sessionStorage). Either way the
// other tier is cleared first so there is exactly one copy in exactly one tier.
export function setUserKey(key: string, remember = false, provider: LlmProvider = "deepseek"): void {
  const k = STORAGE_KEYS[provider];
  const trimmed = key.trim();
  session()?.removeItem(k);
  local()?.removeItem(k);
  if (!trimmed) return;
  (remember ? local() : session())?.setItem(k, trimmed);
}

// Remove the key from BOTH tiers.
export function clearUserKey(provider: LlmProvider = "deepseek"): void {
  const k = STORAGE_KEYS[provider];
  session()?.removeItem(k);
  local()?.removeItem(k);
}

// With no provider: true when the user has a key for ANY provider.
export function hasUserKey(provider?: LlmProvider): boolean {
  if (provider) return getUserKey(provider).length > 0;
  return getUserKey("deepseek").length > 0 || getUserKey("openai").length > 0;
}

// True when the key is the persisted (remembered) one.
export function isKeyRemembered(provider: LlmProvider = "deepseek"): boolean {
  return (local()?.getItem(STORAGE_KEYS[provider])?.trim().length ?? 0) > 0;
}

// LLM provider choice (not a secret). Stored in localStorage so it applies to
// every generation request; empty = server default.
export function getProvider(): LlmProvider | "" {
  const v = local()?.getItem(PROVIDER_STORAGE_KEY);
  return v === "deepseek" || v === "openai" ? v : "";
}

export function setProvider(p: LlmProvider | ""): void {
  if (p) local()?.setItem(PROVIDER_STORAGE_KEY, p);
  else local()?.removeItem(PROVIDER_STORAGE_KEY);
}

// Build request headers. The provider is the user's pick; on "Default" with a
// personal key saved, the provider of that key is used (OpenAI first) so a key
// is never sent to the wrong provider. The key header carries only the key
// that matches the provider.
export function llmHeaders(base: Record<string, string> = {}): Record<string, string> {
  const picked = getProvider();
  const provider: LlmProvider | "" =
    picked || (hasUserKey("openai") ? "openai" : hasUserKey("deepseek") ? "deepseek" : "");
  const key = provider ? getUserKey(provider) : "";
  return {
    ...base,
    ...(key ? { [HEADER]: key } : {}),
    ...(provider ? { [PROVIDER_HEADER]: provider } : {}),
  };
}
