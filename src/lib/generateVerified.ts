import type { Difficulty, Question, QuestionLanguage } from "@/lib/types";
import { chatJson, type LlmConfig } from "@/lib/llm";
import { buildGenerationPrompt, parseQuestions } from "@/lib/questionSchema";

// Generate NUMERICAL questions that pass the deterministic guard, regenerating
// once for whatever was rejected. Anything still missing after the last attempt
// is left to the caller, which pads from the verified seed bank (see
// generate/route.ts and reasoning-exam/route.ts).
//
// Every item returned has already passed validateQuestion + numericalGuard
// (exact fractions, base-year alignment, option-E integrity, no duplicates).

const SET_SIZE = 4; // Types 1-4 on one shared table

export interface VerifiedResult {
  questions: Question[]; // in "preserve" order: the caller balances answer positions once, at the end
  rejected: string[]; // every rejection reason seen, for logs and the retry prompt
  attempts: number;
}

export async function generateVerifiedNumerical(opts: {
  count: number;
  difficulty: Difficulty;
  language: QuestionLanguage;
  config: LlmConfig;
  /** Called before each RETRY. Return false to stop (e.g. the daily LLM cap is used up). */
  canRetry?: () => boolean;
  maxAttempts?: number;
}): Promise<VerifiedResult> {
  const { count, difficulty, language, config, canRetry = () => true, maxAttempts = 3 } = opts;
  const collected: Question[] = [];
  const rejected: string[] = [];
  let attempts = 0;

  // One LLM call per set of up to SET_SIZE questions (one shared table each).
  // A single call for a large batch makes the model emit long, malformed JSON
  // and the whole batch is lost.
  const callOnce = async (n: number, feedback: string): Promise<Question[]> => {
    const { system, user } = buildGenerationPrompt("numerical", n, undefined, difficulty, language);
    const raw = await chatJson(
      [
        { role: "system", content: system },
        { role: "user", content: user + feedback },
      ],
      config,
    );
    return parseQuestions(raw, "numerical", difficulty, language, {
      mode: "preserve",
      onReject: (r) => rejected.push(r),
    });
  };

  while (collected.length < count && attempts < maxAttempts) {
    if (attempts > 0 && !canRetry()) break;
    attempts += 1;
    const need = count - collected.length;
    const reasons = [...new Set(rejected)].slice(-5);
    const feedback =
      attempts > 1 && reasons.length > 0
        ? "\n\nAUTOMATIC CHECKS rejected earlier drafts for these reasons. Fix them, use only the exact printed " +
          "table figures, and do not repeat them:\n- " +
          reasons.join("\n- ")
        : "";

    // Split into sets. The caller already reserved one LLM call for this
    // attempt; every extra set reserves its own through canRetry (daily cap).
    const sizes: number[] = [];
    for (let left = need; left > 0; left -= SET_SIZE) {
      if (sizes.length > 0 && !canRetry()) break;
      sizes.push(Math.min(SET_SIZE, left));
    }

    const results = await Promise.allSettled(sizes.map((n) => callOnce(n, feedback)));
    const ok = results.filter((r): r is PromiseFulfilledResult<Question[]> => r.status === "fulfilled");
    if (ok.length === 0) {
      const firstErr = results.find((r): r is PromiseRejectedResult => r.status === "rejected");
      if (attempts === 1 && firstErr) throw firstErr.reason; // route falls back to the seed bank
      break; // a failed retry keeps what we already have
    }
    for (const r of results) {
      if (r.status === "rejected") {
        rejected.push(`LLM call failed: ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`);
      }
    }
    for (const r of ok) collected.push(...r.value);
  }

  return { questions: collected.slice(0, count), rejected, attempts };
}
