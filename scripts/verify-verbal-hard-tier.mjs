// Verifies the HARD verbal-RC "inference tier" prompt and its seed item.
// Run: npx tsx scripts/verify-verbal-hard-tier.mjs
import { buildGenerationPrompt } from "../src/lib/questionSchema.ts";
import { SEED_QUESTIONS } from "../src/data/questions.ts";

let fail = 0;
const check = (n, c) => { console.log(`${c ? "PASS" : "FAIL"}  ${n}`); if (!c) fail++; };

const hard = buildGenerationPrompt("verbal-rc", 4, undefined, "hard", "pt-PT").system;
const medium = buildGenerationPrompt("verbal-rc", 4, undefined, "medium", "pt-PT").system;
check("hard prompt has INFERENCE TIER", hard.includes("INFERENCE TIER (required for HARD)"));
check("hard prompt demands cross-attribution distractors", hard.includes("CROSS-ATTRIBUTIONS"));
check("hard prompt has ENTITY-ATTRIBUTE format", hard.includes("ENTITY-ATTRIBUTE") && !medium.includes("ENTITY-ATTRIBUTE"));
check("prompt has trap checklist (acronyms, homonyms, partial constructions)", hard.includes("ACRONYMS") && hard.includes("HOMONYMS AND HOMOPHONES") && hard.includes("PARTIAL CONSTRUCTIONS"));
check("medium prompt has no inference tier", !medium.includes("CROSS-ATTRIBUTIONS"));

for (const n of ["04", "05", "06", "07", "08", "09"]) {
  const q = SEED_QUESTIONS.find((x) => x.id === `verbalrc-ptpt-${n}`);
  check(`${n}: seed exists`, !!q);
  if (!q) continue;
  const words = q.stem.split("Qual das seguintes")[0].trim().split(/\s+/).length;
  check(`${n}: passage 120-190 words (got ${words})`, words >= 120 && words <= 190);
  const lens = Object.values(q.choices).map((c) => c.length);
  check(`${n}: option lengths within 1.35x`, Math.max(...lens) / Math.min(...lens) <= 1.35);
  check(`${n}: one true note, matching answer`, Object.values(q.optionNotes).filter((x) => x.verdict === "true").length === 1 && q.optionNotes[q.answer].verdict === "true");
}
const ans = ["05", "06", "07", "08", "09"].map((n) => SEED_QUESTIONS.find((x) => x.id === `verbalrc-ptpt-${n}`)?.answer);
check(`correct letters vary (${ans.join(",")})`, new Set(ans).size >= 4);
process.exit(fail ? 1 : 0);
