"use client";

import { useEffect, useState } from "react";
import { getProvider, setProvider, type LlmProvider } from "@/lib/userKey";

// LLM provider picker. The choice is kept in this browser (localStorage) and
// sent as a header on every generation request, so it applies app-wide.
// "Default" lets the server decide (OpenAI when LLM_OPEN_API_KEY is set).
export default function ProviderSelect() {
  const [value, setValue] = useState<LlmProvider | "">("");

  // Read after mount so the server render and first client render match.
  useEffect(() => {
    setValue(getProvider());
  }, []);

  return (
    <>
      <label className="text-sm text-neutral-600" htmlFor="llm-provider">
        Model:
      </label>
      <select
        id="llm-provider"
        className="rounded border border-neutral-300 px-2 py-1"
        value={value}
        onChange={(e) => {
          const next = e.target.value as LlmProvider | "";
          setValue(next);
          setProvider(next);
        }}
      >
        <option value="">Default</option>
        <option value="deepseek">DeepSeek</option>
        <option value="openai">OpenAI</option>
      </select>
    </>
  );
}
