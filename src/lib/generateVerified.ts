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
  const { count, difficulty, language, config, canRetry = () => true, maxAttempts = 2 } = opts;
  const collected: Question[] = [];
  const rejected: string[] = [];
  let attempts = 0;

  while (collected.length < count && attempts < maxAttempts) {
    if (attempts > 0 && !canRetry()) break;
    attempts += 1;
    const need = count - collected.length;
    const { system, user } = buildGenerationPrompt("numerical", need, undefined, difficulty, language);
    const reasons = [...new Set(rejected)].slice(-5);
    const feedback =
      attempts > 1 && reasons.length > 0
        ? "\n\nAUTOMATIC CHECKS rejected earlier drafts for these reasons. Fix them, use only the exact printed " +
          "table figures, and do not repeat them:\n- " +
          reasons.join("\n- ")
        : "";
    let raw: string;
    try {
      raw = await chatJson(
        [
          { role: "system", content: system },
          { role: "user", content: user + feedback },
        ],
        config,
      );
    } catch (err) {
      if (attempts === 1) throw err; // first call failed: let the route fall back to the seed bank
      break; // a failed retry keeps what we already have
    }
    const parsed = parseQuestions(raw, "numerical", difficulty, language, {
      mode: "preserve",
      onReject: (r) => rejected.push(r),
    });
    collected.push(...parsed);
  }

  return { questions: collected.slice(0, count), rejected, attempts };
}
