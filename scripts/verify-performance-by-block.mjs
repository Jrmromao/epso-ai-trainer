// Verifies the per-block results diagram data. Run: npx tsx scripts/verify-performance-by-block.mjs
import { toBlockStats, VENN_PLACEMENT, VENN_SETS, VENN_RADIUS, chipColour } from "../src/lib/performanceByBlock.ts";

let fail = 0;
const check = (n, c, x = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${x ? "  — " + x : ""}`); if (!c) fail++; };

const rec = (block, ok) => ({ questionId: "q", topic: "ai-act", chosen: ok ? "A" : null, correct: "A", isCorrect: ok, ...(block ? { block } : {}) });
const stats = toBlockStats([rec(3, true), rec(3, false), rec(3, true), rec(12, false), rec(undefined, true)]);
const s = (id) => stats.find((x) => x.id === id);
check("15 stats returned", stats.length === 15);
check("block 3: 2/3 = 67%", s(3).correct === 2 && s(3).total === 3 && s(3).pct === 67);
check("a skipped answer counts as not correct", s(12).pct === 0 && s(12).total === 1);
check("untested block has null pct", s(1).pct === null && s(1).total === 0);
check("records without a block are ignored", stats.reduce((n, x) => n + x.total, 0) === 4);

check("colour bands", chipColour(null).label === "Not tested" && chipColour(49).label === "Needs work" && chipColour(50).label === "Borderline" && chipColour(74).label === "Borderline" && chipColour(75).label === "Solid");

check("every block 1-15 is placed exactly once", Object.keys(VENN_PLACEMENT).length === 15 && [...Array(15)].every((_, i) => VENN_PLACEMENT[i + 1]));
// Geometry: each chip must lie inside exactly the circles of its sets (margin for the chip radius).
const inside = (p, set) => Math.hypot(p.x - VENN_SETS[set].cx, p.y - VENN_SETS[set].cy) < VENN_RADIUS - 8;
const outside = (p, set) => Math.hypot(p.x - VENN_SETS[set].cx, p.y - VENN_SETS[set].cy) > VENN_RADIUS + 8;
const bad = [];
for (const [id, p] of Object.entries(VENN_PLACEMENT)) {
  for (const set of Object.keys(VENN_SETS)) {
    const want = p.sets.includes(set);
    if (want ? !inside(p, set) : !outside(p, set)) bad.push(`${id}/${set}`);
  }
}
check("chips sit inside their own circles and outside the others", bad.length === 0, bad.join(" "));
// Chips must not overlap each other (radius 15).
const ps = Object.entries(VENN_PLACEMENT);
const clash = [];
for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) if (Math.hypot(ps[i][1].x - ps[j][1].x, ps[i][1].y - ps[j][1].y) < 32) clash.push(`${ps[i][0]}-${ps[j][0]}`);
check("no two chips overlap", clash.length === 0, clash.join(" "));
process.exit(fail ? 1 : 0);
