// Standalone verification of the numerical consistency gate against the
// real-world broken item the user reported, plus control cases.
// Run with: npx tsx scripts/verify-numerical-gate.mjs
import { validateQuestion, buildGenerationPrompt } from "../src/lib/questionSchema.ts";

let pass = 0, fail = 0;
function check(name, actual, expected) {
  const ok = actual === expected;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name} (got ${actual}, expected ${expected})`);
  ok ? pass++ : fail++;
}

// 1) The reported broken item: correct compound answer (32,1% / 1,05x) is NOT
//    in the options; key is E (32,1% / 1,6x). Must be REJECTED (null).
const broken = {
  stem: "Qual foi, entre 2018 e 2023, a variação percentual da despesa de I&D executada pelas empresas, e quantas vezes essa variação excede a variação percentual registada no setor do ensino superior no mesmo período?",
  table: {
    caption: "I&D — despesa interna bruta por setor, 2018 e 2023",
    headers: ["Setor", "2018 (M EUR)", "2023 (M EUR)"],
    rows: [["Empresas", "148 620", "196 340"], ["Ensino superior", "68 415", "89 270"]],
  },
  choices: {
    A: "A variação das empresas foi de 24,3%, ou seja, cerca de 1,2 vezes a do ensino superior.",
    B: "A variação das empresas foi de 47,7%, ou seja, cerca de 2,4 vezes a do ensino superior.",
    C: "A variação das empresas foi de 30,5%, ou seja, cerca de 1,0 vez a do ensino superior.",
    D: "A variação das empresas foi de 32,1%, ou seja, cerca de 3,2 vezes a do ensino superior.",
    E: "A variação das empresas foi de 32,1%, ou seja, cerca de 1,6 vezes a do ensino superior.",
  },
  answer: "E",
  explanation: "A variação das empresas é 32,11% e a do ensino superior 30,48%; o rácio é 1,05.",
  workedSolution:
    "196 340 − 148 620 = 47 720. 47 720 / 148 620 = 0,3211 (32,11%). (89 270 − 68 415) / 68 415 = 30,48%. Rácio = 32,11 / 30,48 = 1,05.",
  difficulty: "hard",
  language: "pt-PT",
};
check("reported broken item is rejected", validateQuestion(broken, "numerical", "hard", "pt-PT") === null ? null : "NOT-NULL", null);

// 2) Self-contradiction: worked solution says "a resposta correta é D" but key is E.
const contradiction = {
  ...broken,
  // Make the compound answer actually present so ONLY the contradiction gate fires.
  choices: { ...broken.choices, E: "A variação das empresas foi de 32,1%, ou seja, cerca de 1,05 vezes a do ensino superior." },
  workedSolution: broken.workedSolution + " A resposta correta é D.",
};
check("self-contradiction (says D, key E) rejected", validateQuestion(contradiction, "numerical", "hard", "pt-PT") === null ? null : "NOT-NULL", null);

// 3) Valid compound item: E holds the correct 32,1% / 1,05x and is keyed. Must SURVIVE.
const validCompound = {
  ...broken,
  choices: { ...broken.choices, E: "A variação das empresas foi de 32,1%, ou seja, cerca de 1,05 vezes a do ensino superior." },
  answer: "E",
  answerExpression: "(196340-148620)/148620*100",
};
const r3 = validateQuestion(validCompound, "numerical", "hard", "pt-PT");
check("valid compound item survives", r3 === null ? "NULL" : "KEPT", "KEPT");

// 4) Valid single-value item (sanity: gate still lets normal items through).
const single = {
  stem: "Qual foi a variação percentual da despesa das empresas entre 2018 e 2023?",
  table: { caption: "I&D", headers: ["Setor", "2018", "2023"], rows: [["Empresas", "148 620", "196 340"]] },
  choices: { A: "24,3%", B: "47,7%", C: "30,5%", D: "32,1%", E: "Impossível responder" },
  answer: "D",
  answerExpression: "(196340-148620)/148620*100",
  explanation: "47 720 / 148 620 = 32,1%.",
  workedSolution: "196 340 − 148 620 = 47 720. 47 720 / 148 620 = 0,321 = 32,1%.",
  difficulty: "hard",
  language: "pt-PT",
};
const r4 = validateQuestion(single, "numerical", "hard", "pt-PT");
check("valid single-value item survives", r4 === null ? "NULL" : "KEPT", "KEPT");

// 5) Type 1 ratio (figures corrected: the earlier fixture's own ratio was 0.42, not 2/3,
// which the new answer-expression check exposed): option text is the fraction, worked solution ends on it.
const ratio = {
  stem: "In 2015, what was the approximate ratio of Sweden's GDP to Spain's GDP?",
  table: {
    caption: "R&D",
    headers: ["Country", "R&D (million EUR) 2015", "R&D (% of GDP) 2015"],
    rows: [["Sweden", "21.6", "1.8"], ["Spain", "16.0", "2.0"]],
  },
  choices: { A: "1/3", B: "3/2", C: "2/3", D: "3/1", E: "Cannot be determined" },
  answer: "B",
  answerExpression: "(21.6/0.018)/(16/0.02)",
  explanation: "Sweden base = 21.6/0.018 = 1200; Spain base = 16.0/0.02 = 800; ratio = 3/2.",
  workedSolution: "Sweden GDP 2015 = 21.6 / 0.018 = 1200. Spain GDP 2015 = 16.0 / 0.02 = 800. Ratio = 1200 / 800 = 3/2",
  difficulty: "medium",
  language: "en",
};
const r5 = validateQuestion(ratio, "numerical", "medium", "en");
check("fraction ratio item survives", r5 === null ? "NULL" : "KEPT", "KEPT");
check("fraction ratio stays keyed to B", r5 && r5.answer, "B");

// 6) The OLD fixture (ratio "≈ 2/3" from rounded GDPs; the exact value is 0.668) is now rejected: fractions must be exact.
const approx = { ...ratio, table: { ...ratio.table, rows: [["Sweden", "14800", "3.26"], ["Spain", "13250", "1.95"]] }, choices: { A: "1/3", B: "2/3", C: "3/2", D: "3/1", E: "Cannot be determined" }, answerExpression: "(14800/0.0326)/(13250/0.0195)", workedSolution: "Sweden GDP = 14800 / 0.0326 ≈ 454000. Spain GDP = 13250 / 0.0195 ≈ 679000. Ratio ≈ 454000 / 679000 ≈ 2/3" };
check("approximate ratio (≈ 2/3, exact 0.668) is rejected", validateQuestion(approx, "numerical", "medium", "en") === null ? null : "NOT-NULL", null);

// 6) Type 3: no digits in the solution, E is the missing-data answer.
const missing = {
  stem: "By how many million EUR did Italy's R&D expenditure change between 2015 and 2018?",
  table: {
    caption: "R&D",
    headers: ["Country", "R&D (% of GDP) 2015", "R&D (% of GDP) 2018"],
    rows: [["Italy", "1.34", "1.39"]],
  },
  choices: { A: "1200", B: "2400", C: "3600", D: "4800", E: "Cannot be determined" },
  answer: "E",
  explanation: "Only the percentage of GDP is given. GDP growth is not given, so the absolute change cannot be computed.",
  workedSolution: "The table gives only the share of GDP in each year. The growth of GDP is not provided, so the absolute change cannot be determined.",
  difficulty: "medium",
  language: "en",
};
const r6 = validateQuestion(missing, "numerical", "medium", "en");
check("missing-data item survives", r6 === null ? "NULL" : "KEPT", "KEPT");
check("missing-data stays keyed to E", r6 && r6.answer, "E");

// Prompt carries the percentage-point vs percent trap directive.
const np = buildGenerationPrompt("numerical", 4, undefined, "hard", "en");
check("numerical prompt carries pp-vs-percent trap", /PERCENTAGE POINTS vs PERCENT/.test(np.system) ? "YES" : "NO", "YES");
check("pp-vs-percent trap gives the 4%->6% example", /50% RELATIVE/.test(np.system) ? "YES" : "NO", "YES");
check("SEPARATION rule carves out the pp-vs-% pair", /Exception: a percentage-point-vs-percent/.test(np.system) ? "YES" : "NO", "YES");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
