// Verifies the deterministic numerical guard against the two live bugs plus
// option-E integrity, duplicates and fraction simplification.
// Run: npx tsx scripts/verify-numerical-guard.mjs
import { numericalGuard, gcd, parseExpression, evalExact, growthWindow } from "../src/lib/numericalGuard.ts";
import { parseQuestions, buildGenerationPrompt, buildCritiquePrompt } from "../src/lib/questionSchema.ts";
import { SEED_QUESTIONS } from "../src/data/questions.ts";

let fail = 0;
const check = (n, c, x = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${x ? "  — " + x : ""}`); if (!c) fail++; };
const E = "Cannot be determined";

// ---- helpers ----
check("gcd", gcd(148, 126) === 2 && gcd(74, 63) === 1 && gcd(0, 5) === 5 && gcd(-12, 18) === 6);
const ex = (s) => { const t = parseExpression(s); const r = t && evalExact(t); return r ? `${r.n}/${r.d}` : null; };
check("exact: 14.8/12.6 = 74/63", ex("14.8/12.6") === "74/63", ex("14.8/12.6"));
check("exact: (21.6/0.018)/(16/0.02) = 3/2", ex("(21.6/0.018)/(16/0.02)") === "3/2");
check("exact: 0.1+0.2 = 3/10 (no float error)", ex("0.1+0.2") === "3/10");
check("exact: 28.6/1.05 = 5720/210 reduced", ex("28.6/1.05") === "572/21");
check("unsupported syntax returns null", parseExpression("√4") === null && parseExpression("4/0") !== null && ex("4/0") === null);
check("growth window EN/PT/Year n", JSON.stringify(growthWindow("grew by 5% between 2015 and 2020")) === '{"start":"2015","end":"2020"}'
  && growthWindow("cresceu 5% entre 2015 e 2020")?.end === "2020" && growthWindow("rose 15% from the previous year to Year 1")?.end === "year1");

// ---- Bug 1: unrounded table vs rounded option ----
const ratioTable = { caption: "t", headers: ["Country", "GDP per capita 2020 (thousand EUR)"], rows: [["Sweden", "14.8"], ["Austria", "12.6"]] };
const ratio = (key, choices, expr, ws) => numericalGuard({
  choices: { A: choices[0], B: choices[1], C: choices[2], D: choices[3], E }, answer: key, answerExpression: expr,
  workedSolution: ws, stem: "What is the ratio of Sweden's GDP per capita to Austria's in 2020?", table: ratioTable });
const opts = ["63/74", "74/63", "14/15", "5/4"];
check("Bug 1: exact 74/63 present and keyed passes", ratio("B", opts, "14.8/12.6", "GDP per capita 2020: Sweden 14.8 and Austria 12.6, so 14.8 ÷ 12.6 = 148/126 = 74/63") === null,
  String(ratio("B", opts, "14.8/12.6", "GDP per capita 2020: Sweden 14.8 and Austria 12.6, so 14.8 ÷ 12.6 = 148/126 = 74/63")));
const r1 = ratio("A", ["7/6", "6/7", "74/63", "5/4"], "14.8/12.6", "Sweden 14.8 ÷ Austria 12.6 ≈ 7/6");
check("Bug 1: 7/6 keyed against expression 14.8/12.6 is rejected", r1 !== null && /exact/.test(r1), r1);
const r2 = ratio("A", ["7/6", "6/7", "5/4", "4/5"], "14/12", "Sweden 14 ÷ Austria 12 = 7/6");
check("Bug 1: expression built from rounded 14/12 is rejected", r2 !== null && /14|rounded/.test(r2), r2);
const r3 = ratio("A", ["148/126", "126/148", "5/4", "4/5"], "14.8/12.6", "14.8 ÷ 12.6 = 148/126");
check("Bug 1: unsimplified fraction 148/126 is rejected", r3 !== null && /simplified/.test(r3), r3);
const r4 = ratio("B", ["74/63", "74/63", "5/4", "4/5"], "14.8/12.6", "14.8 ÷ 12.6 = 74/63");
check("duplicate option strings are rejected", r4 !== null && /identical/.test(r4), r4);
const r5 = ratio("B", ["1.5", "3/2", "5/4", "4/5"], "14.8/12.6", "14.8 ÷ 12.6 = 74/63");
check("equal values written differently (1.5 vs 3/2) are rejected", r5 !== null && /same value/.test(r5), r5);
const r6 = ratio("B", ["63/74", "74/63", "14/15", "5/4"], "14.8/12.6", "Sweden 14 ÷ Austria 12 = 74/63");
check("worked solution that quotes rounded 14 and 12 is rejected", r6 !== null && /never quotes/.test(r6), r6);

// ---- Bug 2: base-year mismatch ----
const growthTable = { caption: "t", headers: ["Region", "Social expenditure 2015 (EUR m)", "Social expenditure 2020 (EUR m)"], rows: [["Centro", "20.0", "28.6"], ["Norte", "31.0", "33.3"]] };
const growth = (stem, key, label, expr, ws, table = growthTable) => numericalGuard({
  choices: { A: key === "A" ? label : "30.03", B: key === "B" ? label : "27.24", C: key === "C" ? label : "26.00", D: key === "D" ? label : "22.50", E }, answer: key, answerExpression: expr, workedSolution: ws, stem, table });
const stem15 = "Social expenditure in Centro grew by 5% between 2015 and 2020. What was it in 2015?";
check("Bug 2: 2020 figure multiplied by 1.05 is rejected", /base-year/.test(growth(stem15, "A", "30.03", "28.6*1.05", "Social expenditure 2020: 28.6 × 1.05 = 30.03") ?? ""),
  String(growth(stem15, "A", "30.03", "28.6*1.05", "Social expenditure 2020: 28.6 × 1.05 = 30.03")));
check("Bug 2: reverse percentage 28.6/1.05 passes", growth(stem15, "B", "27.24", "28.6/1.05", "Social expenditure 2020 is 28.6; 2015 = 28.6 ÷ 1.05 = 27.24") === null,
  String(growth(stem15, "B", "27.24", "28.6/1.05", "Social expenditure 2020 is 28.6; 2015 = 28.6 ÷ 1.05 = 27.24")));
check("forward growth on the 2015 figure passes", growth("Centro's expenditure grew by 5% between 2015 and 2020. What is the 2020 value?", "A", "21.00", "20*1.05", "Social expenditure 2015: 20.0 × 1.05 = 21.00") === null,
  String(growth("Centro's expenditure grew by 5% between 2015 and 2020. What is the 2020 value?", "A", "21.00", "20*1.05", "Social expenditure 2015: 20.0 × 1.05 = 21.00")));
check("Bug 2: a 2015 figure divided by the growth factor is rejected", /base-year/.test(growth("Centro's expenditure grew by 5% between 2015 and 2020. What is the 2020 value?", "C", "19.05", "20/1.05", "Social expenditure 2015: 20.0 ÷ 1.05 = 19.05") ?? ""));
check("Bug 2 (PT stem): 2020 × 1.05 rejected", /base-year/.test(growth("A despesa social no Centro cresceu 5% entre 2015 e 2020. Qual era em 2015?", "A", "30.03", "28.6*1.05", "Despesa 2020: 28.6 × 1.05 = 30.03") ?? ""));
const rowTable = { caption: "t", headers: ["Year", "Output (GWh)"], rows: [["2000", "138.0"], ["2003", "149.0"]] };
check("year-as-row table: growth on the 2003 row is rejected", /base-year/.test(growth("Output grew by 4% between 2000 and 2003. What was it in 2000?", "A", "154.96", "149*1.04", "Output 2003: 149.0 × 1.04 = 154.96", rowTable) ?? ""));
check("expression with a made-up figure is rejected", /not printed/.test(growth(stem15, "A", "27.30", "27.3", "Social expenditure 2015 is 27.3") ?? ""));

// ---- Option E integrity ----
const eItem = (expr, ws) => numericalGuard({ choices: { A: "1/2", B: "2/3", C: "3/2", D: "3/1", E }, answer: "E", answerExpression: expr, workedSolution: ws, stem: "How many more people lived there in 2003 than in 2000?", table: ratioTable });
check("keyed E, nothing computed: passes", eItem("", "The growth of the population between 2000 and 2003 is not given, so the change in people cannot be found.") === null);
check("keyed E but the solution computes a figure is rejected", /computed figure/.test(eItem("", "Population 10 × 1.04 = 10.4, so the answer is 0.4") ?? ""));
check("keyed E but answerExpression computes a value is rejected", /computes one/.test(eItem("10*1.04", "Missing growth") ?? ""));

// ---- end to end through parseQuestions (existing gates + guard) ----
const raw = (o) => JSON.stringify({ questions: [{ table: ratioTable, stem: "What is the ratio of Sweden's GDP per capita to Austria's in 2020?", choices: { A: "63/74", B: "74/63", C: "2/1", D: "3/1", E }, answer: "B", difficulty: "medium", language: "en", explanation: "x", workedSolution: "Sweden 14.8 ÷ Austria 12.6 = 148/126 = 74/63", steps: ["a"], answerExpression: "14.8/12.6", ...o }] });
const reasons = [];
check("parseQuestions keeps the exact item", parseQuestions(raw({}), "numerical", "medium", "en", { mode: "preserve" }).length === 1);
const bad = parseQuestions(raw({ choices: { A: "7/6", B: "6/7", C: "2/1", D: "1/3", E }, answer: "A", workedSolution: "Sweden 14 ÷ Austria 12 = 7/6", answerExpression: "14/12" }), "numerical", "medium", "en", { mode: "preserve", onReject: (r) => reasons.push(r) });
check("parseQuestions drops the rounded item and reports why", bad.length === 0 && reasons.length === 1 && /14|rounded/.test(reasons[0]), reasons.join(" | "));

// ---- prompts carry the four rules in EN and PT ----
for (const lang of ["en", "pt-PT"]) {
  const s = buildGenerationPrompt("numerical", 4, undefined, "medium", lang).system;
  check(`${lang} prompt: rules 1-4`, ["RULE 1", "RULE 2", "RULE 3", "RULE 4", "greatest common divisor", "÷ (1 + rate)", "DESIGN THE TABLE BACKWARDS"].every((t) => s.includes(t)));
}
check("pt-PT prompt has the Portuguese restatement", buildGenerationPrompt("numerical", 4, undefined, "medium", "pt-PT").system.includes("REGRAS DE EXATIDÃO"));
check("critique prompt keeps the item exact", /KEEP THE ITEM EXACT/.test(buildCritiquePrompt("numerical", "{}").system));

// ---- seed bank: no seed breaks the option-level rules ----
const seeds = SEED_QUESTIONS.filter((q) => q.topic === "numerical");
const bad2 = seeds.map((q) => [q.id, numericalGuard({ choices: q.choices, answer: q.answer, answerExpression: "", workedSolution: q.workedSolution ?? "", stem: q.stem, table: q.table })])
  .filter(([, r]) => r && !/answerExpression is missing/.test(r) && !/computes one/.test(r));
check(`seeds: no duplicate options or unsimplified fractions (${seeds.length} items)`, bad2.length === 0, bad2.map((b) => b.join(": ")).join(" | "));

// ---- retry flow with a mocked LLM (no network) ----
const { generateVerifiedNumerical } = await import("../src/lib/generateVerified.ts");
const mkItem = (o) => ({ table: ratioTable, stem: "What is the ratio of Sweden's GDP per capita to Austria's in 2020?", choices: { A: "63/74", B: "74/63", C: "2/1", D: "3/1", E }, answer: "B", difficulty: "medium", language: "en", explanation: "x", workedSolution: "Sweden 14.8 ÷ Austria 12.6 = 148/126 = 74/63", steps: ["a"], answerExpression: "14.8/12.6", ...o });
const roundedItem = mkItem({ choices: { A: "7/6", B: "6/7", C: "2/1", D: "1/3", E }, answer: "A", workedSolution: "Sweden 14 ÷ Austria 12 = 7/6", answerExpression: "14/12" });
const replies = [JSON.stringify({ questions: [roundedItem] }), JSON.stringify({ questions: [mkItem({})] })];
const sent = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (_url, init) => {
  sent.push(JSON.parse(init.body).messages[1].content);
  return new Response(JSON.stringify({ choices: [{ message: { content: replies[sent.length - 1] ?? JSON.stringify({ questions: [] }) } }] }), { status: 200 });
};
const cfg = { baseUrl: "http://mock", apiKey: "k", model: "m" };
const rv1 = await generateVerifiedNumerical({ count: 1, difficulty: "medium", language: "en", config: cfg });
check("retry: first draft rejected, second accepted", rv1.questions.length === 1 && rv1.attempts === 2 && rv1.questions[0].choices[rv1.questions[0].answer] === "74/63", `attempts=${rv1.attempts}`);
check("retry: the second request carries the rejection reason", sent.length === 2 && /AUTOMATIC CHECKS/.test(sent[1]) && /14/.test(sent[1]) && !/AUTOMATIC CHECKS/.test(sent[0]));
sent.length = 0; replies[0] = JSON.stringify({ questions: [roundedItem] }); replies[1] = JSON.stringify({ questions: [roundedItem] });
const rv2 = await generateVerifiedNumerical({ count: 1, difficulty: "medium", language: "en", config: cfg });
check("both drafts bad: nothing returned, so the route pads from the seed bank", rv2.questions.length === 0 && rv2.attempts === 2 && rv2.rejected.length >= 2);
sent.length = 0;
const rv3 = await generateVerifiedNumerical({ count: 1, difficulty: "medium", language: "en", config: cfg, canRetry: () => false });
check("canRetry=false (daily cap) stops after one attempt", rv3.attempts === 1 && sent.length === 1);
globalThis.fetch = realFetch;
process.exit(fail ? 1 : 0);
