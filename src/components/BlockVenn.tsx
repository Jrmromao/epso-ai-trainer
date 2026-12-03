"use client";

import type { AnswerRecord } from "@/lib/types";
import {
  VENN_PLACEMENT,
  VENN_RADIUS,
  VENN_SETS,
  chipColour,
  toBlockStats,
} from "@/lib/performanceByBlock";

// Per-block results as a Venn diagram. Three overlapping circles group the 15
// syllabus blocks by domain; each block is a numbered chip coloured by accuracy
// in this run (grey = not tested). A text list below gives the same data for
// screen readers and for reading exact scores.
export default function BlockVenn({ records }: { records: AnswerRecord[] }) {
  const stats = toBlockStats(records);
  const tested = stats.filter((s) => s.total > 0);
  if (tested.length === 0) return null;
  const byId = new Map(stats.map((s) => [s.id, s]));
  const weakest = [...tested].sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0));

  return (
    <div className="mt-4 rounded-lg border border-neutral-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-neutral-800">Performance by syllabus block</h3>
      <p className="mt-1 text-xs text-neutral-500">
        Blocks in an overlap draw on more than one domain. Grey blocks had no question in this run.
      </p>

      <svg
        viewBox="0 0 400 350"
        role="img"
        aria-label="Venn diagram of the 15 syllabus blocks coloured by accuracy. The same data is listed below."
        className="mx-auto mt-2 w-full max-w-md"
      >
        {Object.entries(VENN_SETS).map(([key, c]) => (
          <circle
            key={key}
            cx={c.cx}
            cy={c.cy}
            r={VENN_RADIUS}
            className={
              key === "law"
                ? "fill-sky-200/40 stroke-sky-500"
                : key === "policy"
                  ? "fill-violet-200/40 stroke-violet-500"
                  : "fill-emerald-200/40 stroke-emerald-500"
            }
            strokeWidth={1.5}
          />
        ))}
        <text x={20} y={22} className="fill-sky-800 text-[11px] font-semibold">{VENN_SETS.law.label}</text>
        <text x={380} y={22} textAnchor="end" className="fill-violet-800 text-[11px] font-semibold">{VENN_SETS.policy.label}</text>
        <text x={200} y={344} textAnchor="middle" className="fill-emerald-800 text-[11px] font-semibold">{VENN_SETS.tech.label}</text>

        {Object.entries(VENN_PLACEMENT).map(([idStr, p]) => {
          const id = Number(idStr);
          const s = byId.get(id)!;
          const col = chipColour(s.pct);
          return (
            <g key={id}>
              <title>
                {`Block ${id}: ${s.title}. ${s.pct === null ? "not tested" : `${s.pct}% (${s.correct}/${s.total})`}`}
              </title>
              <circle cx={p.x} cy={p.y} r={15} className={col.fill} strokeWidth={1.5} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" className={`${col.text} text-[12px] font-bold`}>
                {id}
              </text>
            </g>
          );
        })}
      </svg>

      <ul className="mt-3 space-y-1 text-sm">
        {weakest.map((s) => {
          const col = chipColour(s.pct);
          return (
            <li key={s.id} className="flex items-center justify-between gap-3">
              <span className="text-neutral-800">
                <span className="font-medium">Block {s.id}</span> · {s.title}
              </span>
              <span className="shrink-0 tabular-nums text-neutral-700">
                {s.pct}% <span className="text-neutral-500">({s.correct}/{s.total})</span>
                <span className="ml-2 text-xs text-neutral-500">{col.label}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
