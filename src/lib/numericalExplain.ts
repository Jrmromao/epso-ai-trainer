import { type Question, isNumerical } from "@/lib/types";
import { classifyNumerical } from "@/lib/numericalType";
import { growthWindow } from "@/lib/numericalGuard";
import type { ConceptId } from "@/data/numericalExplainers";

// Which plain-language explainers (src/data/numericalExplainers.ts) apply to a
// numerical question. Deterministic, no LLM. Builds on the operation-type
// classifier and adds the four ideas the exam hides inside those types:
// reverse percentage, base year, exact fractions and missing data.

const FRACTION = /^\s*[+-]?\d+\s*\/\s*\d+\s*$/;
const CANNOT = /cannot be determined|imposs[ií]vel responder/i;

export function explainerConcepts(q: Question): ConceptId[] {
  if (!isNumerical(q)) return [];
  const out: ConceptId[] = [];
  const stem = q.stem ?? "";

  // A keyed "cannot be determined" is a different skill from any calculation.
  if (CANNOT.test(q.choices[q.answer] ?? "")) {
    return ["missing-data"];
  }

  const optionsAreFractions = (["A", "B", "C", "D"] as const).every((k) => FRACTION.test(q.choices[k] ?? ""));
  if (optionsAreFractions) out.push("simplify-fraction");

  const reverseWording =
    /\b(before|previous year|year before|prior year)\b|ano anterior|antes d[eoa]|quanto (era|eram|custava)/i.test(stem) &&
    /\d\s*%|per cent|percent|percentagem/i.test(stem);
  const reverseMaths = /\/\s*\(?\s*1[.,]\d+/.test(q.answerExpression ?? "") || /÷\s*\(?\s*1[.,]\d+/.test(q.workedSolution ?? "");
  if (reverseWording && reverseMaths) out.push("reverse-percentage");

  if (growthWindow(stem) && /\d\s*%/.test(stem)) out.push("base-year");

  out.push(...classifyNumerical(q));

  return [...new Set(out)];
}
