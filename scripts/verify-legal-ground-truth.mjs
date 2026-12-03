// Guards the 2026 amended-law content: prompts carry the Omnibus facts, all 15
// syllabus blocks are mapped, study text has no live pre-amendment wording, and
// the 2026 seed items keep their keys from being the longest option too often.
// Run: npx tsx scripts/verify-legal-ground-truth.mjs
import { SYLLABUS_BLOCKS, TOPIC_BLOCKS } from "../src/lib/legalGroundTruth.ts";
import { buildGenerationPrompt, buildCritiquePrompt } from "../src/lib/questionSchema.ts";
import { STUDY_CONTENT } from "../src/data/studyContent.ts";
import { SEED_QUESTIONS } from "../src/data/questions.ts";
import { supersededLawReason, blockCoverage, parseBlock } from "../src/lib/legalGroundTruth.ts";
import { parseQuestions } from "../src/lib/questionSchema.ts";

let fail = 0;
const check = (n, c) => { console.log(`${c ? "PASS" : "FAIL"}  ${n}`); if (!c) fail++; };

check("15 syllabus blocks", SYLLABUS_BLOCKS.length === 15 && SYLLABUS_BLOCKS.every((b, i) => b.id === i + 1));
const mapped = new Set(Object.values(TOPIC_BLOCKS).flat());
check("every block is mapped to a topic", SYLLABUS_BLOCKS.every((b) => mapped.has(b.id)));

for (const t of ["ai-act", "ml-fundamentals", "genai-rag", "mlops", "trustworthy-ai", "policy"]) {
  const s = buildGenerationPrompt(t, 5, undefined, "hard", "en").system;
  check(`${t} prompt: Omnibus + Art 4a + 2018/1725`, /2026\/1744/.test(s) && /Art\. 4a/.test(s) && /2018\/1725/.test(s));
  check(`${t} prompt: actor/duty/number anatomy`, /WHO is competent/.test(s) && /SWAPPED ACTOR/.test(s));
  check(`${t} critique keeps legal ground truth`, /2026\/1744/.test(buildCritiquePrompt(t, "{}").system));
}
check("verbal prompt unaffected", !/2026\/1744/.test(buildGenerationPrompt("verbal", 3, undefined, "easy", "en").system));
check("ai-act prompt lists all its blocks", [1, 2, 3, 4, 5].every((n) => buildGenerationPrompt("ai-act", 5).system.includes(`Block ${n} `)));

const bad = [/ensure a sufficient level of AI literacy/i, /Article 10\(5\)/, /proposed\) AI Liability/i, /~August 2026/];
for (const [topic, c] of Object.entries(STUDY_CONTENT)) {
  const flat = JSON.stringify(c);
  for (const re of bad) {
    const hits = [...flat.matchAll(new RegExp(re.source, "gi"))];
    // Allowed only when the sentence marks it as superseded/deleted.
    const live = hits.filter((m) => !/supersed|deleted|replaces|old/i.test(flat.slice(Math.max(0, m.index - 140), m.index + 140)));
    check(`study ${topic}: no live ${re}`, live.length === 0);
  }
}

const seeds = SEED_QUESTIONS.filter((q) => /^(omni-(0|10)|policy-07)/.test(q.id));
const longest = seeds.filter((q) => {
  const L = ["A", "B", "C", "D"].map((k) => q.choices[k].length);
  return q.choices[q.answer].length === Math.max(...L);
}).length;
check(`2026 seeds: key is longest in <=40% (${longest}/${seeds.length})`, longest / seeds.length <= 0.4);
check("2026 seeds: answer letters vary", new Set(seeds.map((q) => q.answer)).size === 4);
check("2026 seeds: every item has optionNotes with one true verdict",
  seeds.every((q) => q.optionNotes && Object.values(q.optionNotes).filter((o) => o.verdict === "true").length === 1));

// --- whole field bank (legacy + 2026 items) ---
const FIELD = ["ai-act", "ml-fundamentals", "genai-rag", "mlops", "trustworthy-ai", "policy"];
const bank = SEED_QUESTIONS.filter((q) => FIELD.includes(q.topic));
const isLongest = (q) => { const L = ["A", "B", "C", "D"].map((k) => q.choices[k].length); return q.choices[q.answer].length === Math.max(...L); };
const lg = bank.filter(isLongest).length;
check(`field bank: key longest in <=40% (${lg}/${bank.length})`, lg / bank.length <= 0.4);
const dist = Object.fromEntries(["A", "B", "C", "D"].map((k) => [k, bank.filter((q) => q.answer === k).length]));
check(`field bank: no letter above 35% or below 15% ${JSON.stringify(dist)}`, Object.values(dist).every((n) => n / bank.length <= 0.35 && n / bank.length >= 0.15));
check("field bank: no absolute word in a correct option",
  bank.every((q) => !/\b(always|never|in all cases)\b/i.test(q.choices[q.answer])));
check("field bank: every item has a single true notes verdict matching the key when notes exist",
  bank.every((q) => !q.optionNotes || (Object.entries(q.optionNotes).filter(([, v]) => v.verdict === "true").map(([k]) => k).join() === q.answer)));
check("field bank: no seed key trips the superseded-law filter",
  bank.every((q) => supersededLawReason(q.stem, q.choices[q.answer]) === null));

// --- superseded-law filter on synthetic bad keys ---
const bad2 = [
  ["A deployer's duty?", "Providers and deployers must ensure a sufficient level of AI literacy of their staff."],
  ["Which provision lets a provider process special-category data for bias detection?", "Article 10(5) of the AI Act."],
  ["An EU agency wants to process staff data. Which regime applies?", "The GDPR, including legitimate interest under Article 6(1)(f)."],
  ["When do high-risk Annex III duties apply?", "From 2 August 2026."],
  ["Who fines GPAI providers?", "The European AI Board, which supervises providers."],
];
for (const [st, k] of bad2) check(`filter flags: ${k.slice(0, 50)}`, supersededLawReason(st, k) !== null);
check("filter allows labelled old law", supersededLawReason("When?", "2 December 2027; the original date was 2 August 2026.") === null);

// --- end to end: an LLM item with superseded key is dropped, a clean one is kept ---
const mk = (key) => JSON.stringify({ questions: [{
  stem: "A Commission DG deploys a drafting assistant. What does Article 4 require of the deployer?",
  choices: { A: key, B: "Only providers carry the duty under Article 4 of the Act.", C: "The duty applies only to high-risk systems under Annex III.", D: "No duty applies until the Commission publishes guidance." },
  answer: "A", difficulty: "hard", language: "en", explanation: "x" }] });
check("parseQuestions drops superseded key", parseQuestions(mk("Ensure a sufficient level of AI literacy of its staff."), "ai-act", "hard", "en").length === 0);
check("parseQuestions keeps amended key", parseQuestions(mk("Take measures to support the AI literacy of its staff."), "ai-act", "hard", "en").length === 1);

// --- block tagging ---
const cov = blockCoverage(SEED_QUESTIONS);
check(`every syllabus block 1-15 has >=1 seed (${cov.map((b) => b.count).join(",")})`, cov.every((b) => b.count >= 1));
check("block tags are integers 1-15", SEED_QUESTIONS.every((q) => q.block === undefined || (Number.isInteger(q.block) && q.block >= 1 && q.block <= 15)));
check("parseBlock accepts 7 and '7', rejects 0, 16, 'x', null", parseBlock(7) === 7 && parseBlock("7") === 7 && [0, 16, "x", null, 2.5].every((v) => parseBlock(v) === undefined));
const tagged = JSON.stringify({ questions: [{
  stem: "A Commission DG deploys a drafting assistant. What does Article 4 require of the deployer?",
  choices: { A: "Take measures to support the AI literacy of its staff.", B: "Only providers carry the duty under Article 4 of the Act.", C: "The duty applies only to high-risk systems under Annex III.", D: "No duty applies until the Commission publishes guidance." },
  answer: "A", difficulty: "hard", language: "en", block: 5, explanation: "x" }] });
check("parseQuestions keeps a valid block tag", parseQuestions(tagged, "ai-act", "hard", "en")[0]?.block === 5);
check("parseQuestions drops an invalid block tag", parseQuestions(tagged.replace('"block":5', '"block":99'), "ai-act", "hard", "en")[0]?.block === undefined);
check("field prompts ask for the block tag", /"block":number\|null/.test(buildGenerationPrompt("ai-act", 3).system));

// --- Art. 27 FRIA scope and EUDPR citations (checked against EUR-Lex texts, Dec 2026) ---
const b3 = SYLLABUS_BLOCKS.find((b) => b.id === 3).facts.join(" ");
check("block 3 FRIA fact: Annex III only, except point 2, 5(b)/5(c), from 2 Dec 2027", /Annex III \(Art\. 6\(2\)\)/.test(b3) && /EXCEPT point 2/.test(b3) && /5\(b\)/.test(b3) && /2 December 2027/.test(b3));
const b12 = SYLLABUS_BLOCKS.find((b) => b.id === 12).facts.join(" ");
check("block 12 EUDPR: Art. 5(1)(a)-(e) grounds and Art. 24", /Art\. 5\(1\)\(a\)-\(e\)/.test(b12) && /Art\. 24/.test(b12));
check("no seed cites Art. 24 of 2018/1725 for legitimate interest", SEED_QUESTIONS.every((q) => !/legitimate[^.]{0,60}Art(icle|\.) 24|Art(icle|\.) 24[^.]{0,60}legitimate/i.test(JSON.stringify(q))));
const b14 = SYLLABUS_BLOCKS.find((b) => b.id === 14).facts.join(" ");
check("block 14 PLD: Art. 2(2), 8, 11(1)(e)/18, 16 (3 years), 17 (10/25 years), 9 Dec 2026",
  ["Art. 2(2)", "Art. 8", "Art. 11(1)(e)", "Art. 18", "Art. 16", "3 years", "Art. 17", "10 years", "25 years", "9 December 2026"].every((t) => b14.includes(t)));
process.exit(fail ? 1 : 0);
