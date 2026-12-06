import { NextResponse } from "next/server";
import type { Question } from "@/lib/types";
import { chatJson, getLlmConfig, providerFromRequest } from "@/lib/llm";
import { hasValidSession } from "@/lib/auth";
import { tryConsumeLlmCall } from "@/lib/rateLimit";
import { BYOK_HEADER } from "@/lib/userKey";
import { buildSimplifyPrompt, validateEasyWording } from "@/lib/easyWording";

// On-demand "easy wording" of ONE numerical question for the mocks. The client
// sends the question (it already holds it); the model rewrites it in plain
// words and the result is checked in code (same numbers, no computed result,
// no answer leak) before it is returned. If the check fails the client falls
// back to the hand-written concept explainers, so a bad rewrite never shows.

const MAX_BODY_CHARS = 20_000;

function isQuestion(v: unknown): v is Question {
  if (typeof v !== "object" || v === null) return false;
  const q = v as Record<string, unknown>;
  const c = q.choices as Record<string, unknown> | undefined;
  return (
    q.topic === "numerical" &&
    typeof q.id === "string" &&
    typeof q.stem === "string" &&
    (q.language === "en" || q.language === "pt-PT") &&
    typeof c === "object" &&
    c !== null &&
    ["A", "B", "C", "D"].every((k) => typeof c[k] === "string") &&
    typeof q.answer === "string" &&
    "ABCDE".includes(q.answer)
  );
}

export async function POST(req: Request) {
  const byokKey = req.headers.get(BYOK_HEADER)?.trim() || "";
  const provider = providerFromRequest(req);
  const byok = byokKey.length > 0;

  if (!byok && !(await hasValidSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: { question?: unknown };
  try {
    const text = await req.text();
    if (text.length > MAX_BODY_CHARS) return NextResponse.json({ error: "payload too large" }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }
  if (!isQuestion(body.question)) {
    return NextResponse.json({ error: "expected a numerical question" }, { status: 400 });
  }
  const q = body.question;

  if (!byok && !tryConsumeLlmCall()) {
    return NextResponse.json({ error: "Daily AI limit reached — add your own API key to continue." }, { status: 429 });
  }

  const { system, user } = buildSimplifyPrompt(q);
  // One retry with the rejection reason: the first rewrite often just needs a figure restored.
  let reason = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt > 0 && !(byok || tryConsumeLlmCall())) break;
    try {
      const raw = await chatJson(
        [
          { role: "system", content: system },
          { role: "user", content: attempt === 0 ? user : `${user}\n\nYour previous draft was rejected: ${reason}. Fix exactly that.` },
        ],
        getLlmConfig(byokKey || undefined, provider),
      );
      const checked = validateEasyWording(JSON.parse(raw), q);
      if (typeof checked !== "string") return NextResponse.json({ ...checked, source: "ai" });
      reason = checked;
    } catch (e) {
      reason = e instanceof Error ? e.message : "request failed";
      if (/not configured|401|403|429/.test(reason)) break;
    }
  }
  return NextResponse.json({ error: `could not simplify safely (${reason})` }, { status: 502 });
}
