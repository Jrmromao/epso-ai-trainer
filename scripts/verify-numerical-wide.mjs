// Verifies the wide-table, five-numeric-option numerical item (Type 4) and the
// prompt that asks for it. Run: npx tsx scripts/verify-numerical-wide.mjs
import { buildGenerationPrompt, validateQuestion } from "../src/lib/questionSchema.ts";
import { SEED_QUESTIONS } from "../src/data/questions.ts";

let fail = 0;
const check = (n, c, extra = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${extra ? " — " + extra : ""}`); if (!c) fail++; };

const sys = buildGenerationPrompt("numerical", 4, undefined, "medium", "pt-PT").system;
check("prompt allows wide tables (13 columns)", sys.includes("headers.length is 5 to 13"));
check("prompt makes Type 4 options all numeric", sys.includes("E is a NUMBER on this type"));
check("prompt keeps E fixed for Types 1-3", sys.includes("On Types 1, 2 and 3, E is exactly"));

const q = SEED_QUESTIONS.find((x) => x.id === "numerical-ptpt-wide-01");
check("seed exists", !!q);
if (q) {
  const num = (s) => parseFloat(s.replace(/\s/g, "").replace(",", ".").replace(/[^0-9.]/g, ""));
  const t = q.table, col = (name) => t.headers.indexOf(name);
  const row = (c) => t.rows.find((r) => r[0] === c);
  const val = (c, h) => num(row(c)[col(h)]);
  const gdp = (c) => val(c, "População (milhões) 2020") * val(c, "PIB per capita (€) 2020");
  const expected = gdp("Irlanda") + gdp("Finlândia");
  check(`answer ${q.choices[q.answer]} equals recomputed ${expected.toFixed(3)}`, Math.abs(num(q.choices[q.answer]) - expected) < 0.001);
  check("table rectangular", t.rows.every((r) => r.length === t.headers.length), `${t.headers.length} columns`);
  const others = Object.entries(q.choices).filter(([k]) => k !== q.answer).map(([, v]) => num(v));
  check("no wrong option equals the answer", others.every((v) => v !== num(q.choices[q.answer])));
  check("has a near-miss within 0.1%", others.some((v) => Math.abs(v - expected) / expected < 0.001));
  check("all five options numeric", Object.values(q.choices).every((v) => Number.isFinite(num(v))));
  const v = validateQuestion({ ...q, answerExpression: "5.006907*81250+5.541017*45120" }, "numerical", "medium", "pt-PT");
  check("passes validateQuestion (numeric E allowed)", v !== null);
  check("validated answer still the correct value", v !== null && Math.abs(num(v.choices[v.answer]) - expected) < 0.001);
}

// --- Company time-series, reverse-percentage item ---
check("prompt describes company time-series tables", sys.includes("COMPANY TIME-SERIES"));
check("prompt describes reverse percentage", sys.includes("REVERSE-PERCENTAGE"));
const c = SEED_QUESTIONS.find((x) => x.id === "numerical-ptpt-company-01");
check("company seed exists", !!c);
if (c) {
  const n = (s) => parseFloat(s.replace(/\s/g, "").replace(",", ".").replace(/[^0-9.]/g, ""));
  const costs = n(c.table.rows[2][1]);
  const want = { ans: costs / 1.12, fwd: costs * 1.12, sub: costs * 0.88, chg: costs * 0.12, div: costs / 0.88 };
  const got = Object.values(c.choices).map(n).sort((a, b) => a - b);
  const exp = Object.values(want).map((v) => Math.round(v * 100) / 100).sort((a, b) => a - b);
  check("all five options are the named mistakes (and the answer)", got.every((v, i) => Math.abs(v - exp[i]) < 0.011), got.join(" | "));
  check("keyed answer is value / 1.12", Math.abs(n(c.choices[c.answer]) - want.ans) < 0.011);
  check("company table rectangular", c.table.rows.every((r) => r.length === c.table.headers.length));
  check("company item validates", validateQuestion({ ...c, answerExpression: "1203.5/1.12" }, "numerical", "medium", "pt-PT") !== null);
}
process.exit(fail ? 1 : 0);
