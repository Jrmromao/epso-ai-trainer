// Verifies the "explain it like I'm 12" content: completeness in EN and pt-PT,
// the arithmetic inside every worked example, concept detection, and rendering.
// Run: npx tsx scripts/verify-numerical-explainers.mjs
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EXPLAINERS, CONCEPT_ORDER } from "../src/data/numericalExplainers.ts";
import { explainerConcepts } from "../src/lib/numericalExplain.ts";
// tsx compiles JSX with the classic runtime; Next uses the automatic one
globalThis.React = (await import("react")).default;
const mod = await import("../src/components/ExplainSimply.tsx");
const ExplainSimply = mod.default?.default ?? mod.default;

let fail = 0;
const check = (n, c, x = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${x ? "  — " + x : ""}`); if (!c) fail++; };
const langs = ["en", "pt-PT"];

// 1) completeness
for (const id of CONCEPT_ORDER) for (const l of langs) {
  const e = EXPLAINERS[id]?.[l];
  const ok = e && [e.title, e.story, e.trap, e.check, e.example.setup, e.example.working].every((s) => typeof s === "string" && s.trim().length > 8) && e.example.answer.trim().length > 1 && e.steps.length >= 3 && e.steps.every((s) => s.trim());
  check(`${id} (${l}) is complete`, !!ok);
}
check("every concept appears once in the display order", new Set(CONCEPT_ORDER).size === CONCEPT_ORDER.length && CONCEPT_ORDER.length === Object.keys(EXPLAINERS).length);
check("EN and pt-PT have the same number of steps", CONCEPT_ORDER.every((id) => EXPLAINERS[id].en.steps.length === EXPLAINERS[id]["pt-PT"].steps.length));
check("snowball is used for compound growth in both languages", /snowball/i.test(EXPLAINERS["compound-growth"].en.story) && /bola de neve/i.test(EXPLAINERS["compound-growth"]["pt-PT"].story));

// 2) arithmetic in the examples (value must appear in the text, written with . in EN and , in pt-PT)
const has = (id, l, ...needles) => needles.every((n) => JSON.stringify(EXPLAINERS[id][l]).includes(l === "en" ? n : n.replace(".", ",")));
const near = (a, b) => Math.abs(a - b) < 1e-9;
check("basics: 10%+5% of 240 = 36", near(24 + 12, 36) && near(0.15 * 240, 36) && has("basics", "en", "36"));
check("percentage change: 11/138 = 7.97%, 11/149 = 7.4%", near(Math.round(11 / 138 * 10000) / 100, 7.97) && near(Math.round(11 / 149 * 1000) / 10, 7.4) && has("percentage-change", "en", "7.97%", "7.4%") && has("percentage-change", "pt-PT", "7.97%", "7.4%"));
check("percentage points: 42-28 = 14 and 14/28 = 50%", 42 - 28 === 14 && near(14 / 28, 0.5) && has("percentage-points", "en", "14 points", "50%"));
check("share: 24+80+56 = 160 and 24/160 = 15%; shares sum to 100", 24 + 80 + 56 === 160 && near(24 / 160, 0.15) && near(15 + 50 + 35, 100) && near(80 / 160, 0.5) && near(56 / 160, 0.35) && has("share-of-total", "en", "160", "15%"));
check("ratio: 20000/40000 = 1/2", near(20000 / 40000, 0.5) && has("ratio", "en", "1/2"));
check("simplify: 148/126 -> gcd 2 -> 74/63, 74/63 = 14.8/12.6 = 1.1746, 14/12 = 7/6", (() => { const g = (a, b) => (b ? g(b, a % b) : a); return g(148, 126) === 2 && 148 / 2 === 74 && 126 / 2 === 63 && g(74, 63) === 1 && near(Math.round(74 / 63 * 1e4) / 1e4, 1.1746) && near(Math.round(14.8 / 12.6 * 1e4) / 1e4, 1.1746) && g(14, 12) === 2 && 14 / 2 === 7 && 12 / 2 === 6 && Math.abs(7 / 6 - 74 / 63) > 0.005; })() && has("simplify-fraction", "en", "148/126", "74/63", "7/6"));
check("per capita: 150/10 = 15", near(150 / 10, 15) && has("per-capita", "en", "15 GWh"));
check("index: (150-120)/120 = 25%, 120 => +20%", near((150 - 120) / 120, 0.25) && has("index", "en", "25%", "30"));
check("units: 25 x 1000 = 25 000", 25 * 1000 === 25000 && has("unit-trap", "en", "25 000"));
check("reverse: 1044.1/1.15 = 907.91, 1.15 x 907.91 = 1044.1, 120 x 0.8 = 96, 120/1.2 = 100", near(Math.round(1044.1 / 1.15 * 100) / 100, 907.91) && near(Math.round(907.91 * 1.15 * 10) / 10, 1044.1) && near(120 * 0.8, 96) && near(120 / 1.2, 100) && has("reverse-percentage", "en", "907.91", "96"));
check("base year: 21/1.05 = 20 and 21*1.05 = 22.05", near(21 / 1.05, 20) && near(21 * 1.05, 22.05) && has("base-year", "en", "22.05"));
check("compound: 100 -> 105 -> 110.25 (not 110)", near(100 * 1.05, 105) && near(105 * 1.05, 110.25) && has("compound-growth", "en", "105", "110.25"));
check("missing data example uses the 54% / 56% seed figures", has("missing-data", "en", "54%", "56%"));

// 3) detection
const num = (o) => ({ id: "x", topic: "numerical", difficulty: "easy", language: "en", stem: "", choices: { A: "1", B: "2", C: "3", D: "4", E: "Cannot be determined" }, answer: "A", explanation: "", workedSolution: "", ...o });
check("keyed 'cannot be determined' -> only missing-data", JSON.stringify(explainerConcepts(num({ answer: "E" }))) === '["missing-data"]');
check("fraction options -> simplify-fraction", explainerConcepts(num({ stem: "What is the ratio of A to B?", choices: { A: "1/3", B: "3/2", C: "2/3", D: "3/1", E: "Cannot be determined" }, answer: "B" })).includes("simplify-fraction"));
check("growth between two years -> base-year", explainerConcepts(num({ stem: "Spending grew by 5% between 2015 and 2020. What was it in 2015?" })).includes("base-year"));
check("rate before the period + division -> reverse-percentage", explainerConcepts(num({ stem: "Costs rose 15% from the previous year to Year 1. What were they in the year before?", workedSolution: "1 044.1 ÷ 1.15 = 907.91" })).includes("reverse-percentage"));
check("compound wording -> compound-growth", explainerConcepts(num({ stem: "Compounded annual growth of 5% for 3 years" })).includes("compound-growth"));
check("non-numerical question -> nothing", explainerConcepts({ ...num({}), topic: "ai-act" }).length === 0);

// 4) rendering (server side, no hooks)
for (const id of CONCEPT_ORDER) for (const l of langs) {
  const html = renderToStaticMarkup(createElement(ExplainSimply, { concept: id, language: l, open: true }));
  check(`renders ${id} (${l})`, html.includes("<details") && html.includes(EXPLAINERS[id][l].title.replace("&", "&amp;").replace(/'/g, "&#x27;")) && html.includes(l === "en" ? "Picture it" : "Imagine"));
}
// 5) learn mode and the timed mock both offer the floating calculator + scratchpad
import fs from "node:fs";
const learn = fs.readFileSync("src/components/NumericalLearn.tsx", "utf8");
const mock = fs.readFileSync("src/components/MockRunner.tsx", "utf8");
check("learn mode shows the floating calculator and scratchpad (ExamTools)", /<ExamTools calculator \/>/.test(learn) && !/<Calculator\b/.test(learn));
check("the numerical mock keeps ExamTools in easy-wording mode too", /<ExamTools calculator=\{topic === "numerical"\} \/>/.test(mock));
process.exit(fail ? 1 : 0);
