import type { AnswerRecord } from "@/lib/types";
import { SYLLABUS_BLOCKS } from "@/lib/legalGroundTruth";

// Pure helpers for the per-block results diagram. Kept apart from the component
// so the grouping and layout can be checked by a script.

export interface BlockStat {
  id: number;
  title: string;
  correct: number;
  total: number;
  pct: number | null; // null = no question of this block in the run
}

// Accuracy per syllabus block 1-15. Skips count as not-correct (same rule as
// the overall score). Records without a block are ignored.
export function toBlockStats(records: AnswerRecord[]): BlockStat[] {
  return SYLLABUS_BLOCKS.map((b) => {
    const rs = records.filter((r) => r.block === b.id);
    const correct = rs.filter((r) => r.isCorrect).length;
    return {
      id: b.id,
      title: b.title,
      correct,
      total: rs.length,
      pct: rs.length > 0 ? Math.round((correct / rs.length) * 100) : null,
    };
  });
}

export type VennSet = "law" | "policy" | "tech";

// The three overlapping domains. A block sits in every set it draws on, so the
// overlaps are real: e.g. block 12 (personal data in AI) needs the legal text,
// the ethics/policy frame and the technical controls.
export const VENN_SETS: Record<VennSet, { label: string; cx: number; cy: number }> = {
  law: { label: "EU AI law & data law", cx: 145, cy: 125 },
  policy: { label: "Policy, ethics & liability", cx: 255, cy: 125 },
  tech: { label: "Technical & security", cx: 200, cy: 220 },
};
export const VENN_RADIUS = 110;

// Block -> sets it belongs to, and the chip position inside that region.
export const VENN_PLACEMENT: Record<number, { sets: VennSet[]; x: number; y: number }> = {
  1: { sets: ["law"], x: 70, y: 100 },
  2: { sets: ["law"], x: 105, y: 70 },
  3: { sets: ["law"], x: 105, y: 120 },
  4: { sets: ["law"], x: 60, y: 145 },
  5: { sets: ["law"], x: 85, y: 175 },
  6: { sets: ["law", "policy"], x: 180, y: 65 },
  14: { sets: ["law", "policy"], x: 222, y: 65 },
  15: { sets: ["policy"], x: 335, y: 100 },
  7: { sets: ["policy", "tech"], x: 270, y: 180 },
  8: { sets: ["policy", "tech"], x: 240, y: 215 },
  9: { sets: ["tech"], x: 180, y: 285 },
  10: { sets: ["tech"], x: 220, y: 285 },
  11: { sets: ["law", "tech"], x: 130, y: 180 },
  13: { sets: ["law", "tech"], x: 160, y: 215 },
  12: { sets: ["law", "policy", "tech"], x: 200, y: 150 },
};

export interface ChipColour {
  fill: string;
  text: string;
  label: string;
}

// Full static class strings so Tailwind does not purge them.
export function chipColour(pct: number | null): ChipColour {
  if (pct === null) return { fill: "fill-neutral-200 stroke-neutral-400", text: "fill-neutral-600", label: "Not tested" };
  if (pct < 50) return { fill: "fill-red-500 stroke-red-700", text: "fill-white", label: "Needs work" };
  if (pct < 75) return { fill: "fill-amber-400 stroke-amber-600", text: "fill-neutral-900", label: "Borderline" };
  return { fill: "fill-green-500 stroke-green-700", text: "fill-white", label: "Solid" };
}
