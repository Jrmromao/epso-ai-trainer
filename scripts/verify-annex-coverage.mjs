// Verifies that each Annex II duty gap from notice EPSO/AD/430/26 is present in
// the study material and in the field question prompts.
// Run: npx tsx scripts/verify-annex-coverage.mjs
import { STUDY_CONTENT } from "../src/data/studyContent.ts";
import { buildGenerationPrompt } from "../src/lib/questionSchema.ts";

let fail = 0;
const check = (n, c) => { console.log(`${c ? "PASS" : "FAIL"}  ${n}`); if (!c) fail++; };
const text = (t) => JSON.stringify(STUDY_CONTENT[t]);
const sys = (t) => buildGenerationPrompt(t, 4, undefined, "hard", "en").user;

const study = [
  ["ai-act", "AI literacy (Article 4)"], ["ai-act", "Article 86"],
  ["genai-rag", "Model Context Protocol"], ["genai-rag", "Agentic AI"],
  ["mlops", "training-serving skew"], ["mlops", "Testing and QA"],
  ["policy", "contamination"], ["policy", "procurement"],
  ["trustworthy-ai", "Reproducibility"], ["trustworthy-ai", "Traceability"],
];
for (const [t, k] of study) check(`study ${t}: ${k}`, text(t).includes(k));
const prompts = [
  ["ai-act", "AI literacy"], ["genai-rag", "Model Context Protocol"], ["mlops", "training-serving skew"],
  ["policy", "AI procurement"], ["trustworthy-ai", "reproducibility"], ["ml-fundamentals", "build vs buy"],
];
for (const [t, k] of prompts) check(`prompt ${t}: ${k}`, sys(t).includes(k));
process.exit(fail ? 1 : 0);
