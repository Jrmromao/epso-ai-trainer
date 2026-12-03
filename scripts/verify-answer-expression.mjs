// Verifies the server-side answer-key check (answerExpression). The three
// "wrong key" fixtures are real items DeepSeek produced that the older
// worked-solution check let through.
// Run: npx tsx scripts/verify-answer-expression.mjs
import { answerExpressionMatches, validateQuestion } from "../src/lib/questionSchema.ts";

let fail = 0;
const check = (n, c) => { console.log(`${c ? "PASS" : "FAIL"}  ${n}`); if (!c) fail++; };
const E = "Impossível responder";

// 1) Wrong ratio key: true value 4.336, keyed 3/2 (closest option would be 3/1).
const ratio = { A: "1/3", B: "3/2", C: "2/3", D: "3/1", E };
check("rejects ratio keyed 3/2 when true ratio is 4.34", !answerExpressionMatches("(3862.4/0.0204)/(1043.6/0.0239)", ratio, "B"));
check("accepts ratio keyed correctly (3/2 for 1.52)", answerExpressionMatches("1.52", ratio, "B"));

// 2) Wrong key: true value 2294.5, keyed 2 333,3.
const belgium = { A: "2 333,3", B: "2 126,4", C: "2 545,1", D: "7 936,5", E };
check("rejects 2 333,3 when the true value is 2 294,5", !answerExpressionMatches("6148.2/0.0243*1.09*0.0283*0.294", belgium, "A"));
check("accepts the key when it matches (2 294,5)", answerExpressionMatches("6148.2/0.0243*1.09*0.0283*0.294", { ...belgium, A: "2 294,5" }, "A"));

// 3) Near-miss options: key 2 821,7 but true 2 821,131; the closest option is 2 821,4.
const patents = { A: "2 821,4 patentes", B: "2 822,0 patentes", C: "1 295,0 patentes", D: "2 820,8 patentes", E: "2 821,7 patentes" };
check("rejects near-miss key that is not the closest option", !answerExpressionMatches("11.52*112.4+8.91*171.3", patents, "E"));

// 4) Reverse percentage (screenshot item): 1044.1 / 1.15 = 907.91.
const rev = { A: "907,91 milhares de euros", B: "1 200,72 milhares de euros", C: "887,49 milhares de euros", D: "156,62 milhares de euros", E: "1 228,35 milhares de euros" };
check("accepts reverse percentage 1044.1/1.15 = 907,91", answerExpressionMatches("1044.1/1.15", rev, "A"));
check("rejects the forward mistake 1044.1×1.15 keyed as correct", !answerExpressionMatches("1044.1*1.15", rev, "A"));
check("accepts a comma decimal in the expression", answerExpressionMatches("1044,1/1,15", rev, "A"));

// 5) Missing / garbage expressions.
check("rejects a missing expression", !answerExpressionMatches(undefined, rev, "A"));
check("rejects an empty expression", !answerExpressionMatches("  ", rev, "A"));
check("rejects a non-arithmetic expression", !answerExpressionMatches("process.exit(1)", rev, "A"));

// 6) validateQuestion wiring.
const base = {
  stem: "Na empresa, o total de custos aumentou 15% do ano anterior para o Ano 1; qual foi o total de custos no ano anterior?",
  table: { caption: "Custos", headers: ["Dados", "Ano 1"], rows: [["Total de custos (milhares de €)", "1 044,1"]] },
  choices: rev, answer: "A", difficulty: "medium", language: "pt-PT",
  explanation: "1 044,1 ÷ 1,15 = 907,91.", workedSolution: "1 044,1 ÷ 1,15 = 907,91",
};
check("validateQuestion keeps an item with a correct expression", validateQuestion({ ...base, answerExpression: "1044.1/1.15" }, "numerical", "medium", "pt-PT") !== null);
check("validateQuestion drops an item with a wrong expression", validateQuestion({ ...base, answerExpression: "1044.1*1.15" }, "numerical", "medium", "pt-PT") === null);
check("validateQuestion drops a numeric key with no expression", validateQuestion({ ...base }, "numerical", "medium", "pt-PT") === null);
const missing = {
  ...base, stem: "Qual foi o aumento absoluto dos custos entre os dois anos?",
  choices: { A: "100,5", B: "200,5", C: "300,5", D: "400,5", E },
  answer: "E", explanation: "Falta a taxa de crescimento.", workedSolution: "Falta a base de cálculo; não é possível determinar.",
};
check("keyed 'Impossível responder' needs no expression", validateQuestion({ ...missing }, "numerical", "medium", "pt-PT") !== null);
process.exit(fail ? 1 : 0);
