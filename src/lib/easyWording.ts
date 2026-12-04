import type { Question, QuestionLanguage } from "@/lib/types";
import { isNumerical } from "@/lib/types";
import { figureIsTraceable, numbersIn, printedNumbers } from "@/lib/numericalGuard";

// "Easy wording": the SAME numerical question restated for a 12-year-old, so a
// candidate who has been away from maths can still see what is being asked and
// which method to use. The LLM writes it on demand; this module builds the
// prompt and then checks the result in code, because a friendly rewrite that
// changes a number or leaks the answer would be worse than none.

export interface EasyWording {
  easyStem: string; // the question in plain words, same numbers, same labels
  whatToFind: string; // one sentence: the thing the question wants
  plan: string[]; // 2-5 method steps in words (no computed results)
}

const MAX_STEM = 700;
const MAX_STEP = 220;

export function buildSimplifyPrompt(q: Question): { system: string; user: string } {
  const pt = q.language === "pt-PT";
  const system =
    "You rewrite an EPSO numerical-reasoning question so that a 12-year-old could follow it. " +
    "Someone who has not done maths for many years will read it. Output ONLY JSON: " +
    '{"easyStem":string,"whatToFind":string,"plan":string[]}.\n' +
    "RULES:\n" +
    "1. Keep EVERY number, year, country and unit of the original question exactly as printed. " +
    "Do not add, change or round any figure.\n" +
    "2. Use short sentences and everyday words. You may use ONE everyday picture (pizza, sweets, " +
    "a snowball, a recipe) to explain, but keep the real labels so the reader can find them in the table.\n" +
    "3. plan: 2 to 5 short steps describing the METHOD in words, each saying which table figure to " +
    "read (by its column header and year) and what to do with it. Write steps without numbering. " +
    "NEVER write a computed result: no sums, differences, quotients or the final answer. Only figures " +
    "that are printed in the table or the question, or a growth factor built from the printed rate " +
    "(for example 1.05 for 5%), may appear as numbers.\n" +
    "4. Never mention option letters (A-E) and never say which option is correct.\n" +
    "5. whatToFind: one sentence naming what the question wants, including the unit.\n" +
    (pt
      ? "6. Write in European Portuguese (Portugal, not Brazilian), decimal comma, thousands separated by a space.\n"
      : "6. Write in English, decimal point, thousands separated by a space.\n");

  const t = q.table
    ? `Table caption: ${q.table.caption ?? ""}\nHeaders: ${q.table.headers.join(" | ")}\n` +
      q.table.rows.map((r) => r.join(" | ")).join("\n")
    : "(no table)";
  const method = isNumerical(q) ? `\nMethod (for your reference, do not copy numbers from it): ${q.workedSolution}` : "";
  const user = `Question:\n${q.stem}\n\n${t}\n\nOptions: ${["A", "B", "C", "D", "E"]
    .map((k) => q.choices[k as "A"])
    .filter(Boolean)
    .join(" ; ")}${method}`;
  return { system, user };
}

const LETTER_REF = /\b(option|options|answer|opção|opções|resposta|alínea)\s+\(?[A-E]\b|\(\s*[A-E]\s*\)/i;

/**
 * Accepts the model output only if it is the same question in other words:
 * - every number of the original stem is still there,
 * - every other number is printed in the table or stem (or a plain conversion of one),
 * - the correct option is not given away, and no option letter is named.
 * Returns the cleaned wording, or a reason string.
 */
export function validateEasyWording(raw: unknown, q: Question): EasyWording | string {
  if (typeof raw !== "object" || raw === null) return "not an object";
  const r = raw as Record<string, unknown>;
  if (typeof r.easyStem !== "string" || typeof r.whatToFind !== "string" || !Array.isArray(r.plan)) return "wrong shape";
  const easyStem = r.easyStem.trim();
  const whatToFind = r.whatToFind.trim();
  const plan = r.plan.filter((s): s is string => typeof s === "string").map((s) => s.trim()).filter(Boolean);
  if (easyStem.length < 20 || easyStem.length > MAX_STEM) return "easyStem has a bad length";
  if (whatToFind.length < 5 || whatToFind.length > 300) return "whatToFind has a bad length";
  if (plan.length < 2 || plan.length > 5 || plan.some((s) => s.length > MAX_STEP)) return "plan needs 2-5 short steps";

  const all = [easyStem, whatToFind, ...plan].join(" \n ");
  if (LETTER_REF.test(all)) return "mentions an option letter";

  // 1. nothing from the original question may disappear
  const inEasy = numbersIn(easyStem);
  const missing = numbersIn(q.stem).find((n) => !inEasy.some((m) => Math.abs(m - n) < 1e-9));
  if (missing !== undefined) return `easyStem lost the figure ${missing}`;

  // 2. nothing may be added that is not printed (blocks computed results)
  const sources = printedNumbers(q.table, q.stem);
  const stray = numbersIn(all).find((n) => !figureIsTraceable(n, sources));
  if (stray !== undefined) return `the wording contains ${stray}, which is not printed in the question or table`;

  // 3. do not give the correct option away
  const key = (q.choices[q.answer] ?? "").trim();
  if (key.length >= 3 && all.toLowerCase().includes(key.toLowerCase())) return "gives the correct option away";
  const keyNumbers = numbersIn(key);
  if (keyNumbers.length > 0 && !numbersIn(q.stem).some((n) => keyNumbers.includes(n)) && !sources.some((s) => keyNumbers.includes(s))) {
    if (numbersIn(all).some((n) => keyNumbers.some((k) => Math.abs(k - n) < 1e-9))) return "contains the answer figure";
  }

  return { easyStem, whatToFind, plan };
}

export function easyCacheKey(q: Question, language: QuestionLanguage = q.language): string {
  // the stem is part of the key so an edited question never reuses an old rewrite
  let h = 0;
  for (const ch of q.stem + language) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return `easy_wording_v1:${q.id}:${h}`;
}
