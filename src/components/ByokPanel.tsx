"use client";

import { useEffect, useState } from "react";
import {
  clearUserKey,
  getUserKey,
  isKeyRemembered,
  setUserKey,
  type LlmProvider,
} from "@/lib/userKey";

// BYOK panel. Lets the user supply their own DeepSeek and/or OpenAI key so
// generation runs on their credits — bypassing the access code entirely. Each
// key is held in this browser only (sessionStorage by default, or localStorage
// if "remember on this device" is ticked) and sent only as a per-request header
// to our own API routes, and only for the provider it belongs to. Never
// persisted server-side.
export default function ByokPanel() {
  return (
    <div className="mt-4 rounded-lg border border-neutral-300 bg-white p-4">
      <p className="text-sm font-semibold text-neutral-800">
        Use your own API keys (BYOK)
      </p>
      <p className="mt-1 text-xs text-neutral-500">
        Provide your own key to generate questions on your own credits — no
        access code needed. Each key is used only for its own model, picked in
        the &ldquo;Model&rdquo; menu on the practice page. By default a key is
        kept in this browser tab only (cleared when you close it). Tick
        &ldquo;remember on this device&rdquo; to keep it across sessions. It is
        sent solely to power your generation requests and never leaves your
        browser except as a request header.
      </p>
      <KeyRow provider="deepseek" label="DeepSeek key" placeholder="sk-..." />
      <KeyRow provider="openai" label="OpenAI key" placeholder="sk-proj-..." />
    </div>
  );
}

function KeyRow({
  provider,
  label,
  placeholder,
}: {
  provider: LlmProvider;
  label: string;
  placeholder: string;
}) {
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [remember, setRemember] = useState(false);
  const [rememberedNow, setRememberedNow] = useState(false);

  // Read after mount so the server render and first client render match.
  useEffect(() => {
    setSaved(getUserKey(provider).length > 0);
    setRememberedNow(isKeyRemembered(provider));
  }, [provider]);

  function save() {
    setUserKey(key, remember, provider);
    setSaved(true);
    setRememberedNow(remember);
    setKey("");
  }

  function forget() {
    clearUserKey(provider);
    setSaved(false);
    setRememberedNow(false);
    setKey("");
  }

  const inputId = `byok-${provider}`;

  return (
    <div className="mt-4 border-t border-neutral-200 pt-3">
      <label htmlFor={inputId} className="text-sm font-medium text-neutral-700">
        {label}
      </label>
      {saved ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="rounded bg-green-50 px-3 py-1 text-sm text-green-800">
            {rememberedNow
              ? "Your key is remembered on this device."
              : "Your key is set for this session."}
          </span>
          <button
            className="rounded border border-neutral-300 px-3 py-1 text-sm"
            onClick={forget}
          >
            Forget key
          </button>
        </div>
      ) : (
        <div className="mt-2 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              id={inputId}
              type="password"
              autoComplete="off"
              className="min-w-[16rem] flex-1 rounded border border-neutral-300 px-2 py-1"
              placeholder={placeholder}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && key.trim() && save()}
            />
            <button
              className="rounded bg-neutral-900 px-3 py-1 text-white disabled:opacity-40"
              onClick={save}
              disabled={!key.trim()}
            >
              Save key
            </button>
          </div>
          <label className="flex items-center gap-2 text-xs text-neutral-600">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Remember on this device (stored in plaintext in this browser; use
            only on a private machine)
          </label>
        </div>
      )}
    </div>
  );
}
