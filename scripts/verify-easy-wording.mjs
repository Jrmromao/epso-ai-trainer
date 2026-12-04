// Verifies the "easy wording" feature: prompt, the code-side checks on the model
// output (same numbers, no computed result, no answer leak), the route with a
// mocked LLM, and the mock runner's wiring.
// Run: npx tsx scripts/verify-easy-wording.mjs
import fs from "node:fs";
import { buildSimplifyPrompt, validateEasyWording, easyCacheKey } from "../src/lib/easyWording.ts";

let fail = 0;
const check = (n, c, x = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${x ? "  — " + x : ""}`); if (!c) fail++; };
const E = "Cannot be determined";

const q = {
  id: "t-1", topic: "numerical", difficulty: "medium", language: "en",
  stem: "Spending in Centro grew by 5% between 2015 and 2020. What was it in 2015?",
  table: { caption: "Social expenditure (EUR m)", headers: ["Region", "Social expenditure 2020 (EUR m)"], rows: [["Centro", "21.0"], ["Norte", "33.6"]] },
  choices: { A: "22.05", B: "20", C: "21", D: "19", E },
  answer: "B", explanation: "x", workedSolution: "Centro 2020 = 21.0; 21.0 ÷ 1.05 = 20", answerExpression: "21/1.05",
};
const good = {
  easyStem: "Picture a staircase from 2015 up to 2020. Spending in Centro grew by 5% between 2015 and 2020. The table gives the spending on the 2020 step. What was it back on the 2015 step?",
  whatToFind: "Centro's spending in 2015, in millions of euros.",
  plan: ["Find Centro in the 2020 column of the table.", "Growth of 5% means the 2020 number is 1.05 times the 2015 number.", "To go back to 2015, divide the 2020 number by 1.05."],
};
const reject = (o, re) => { const r = validateEasyWording({ ...good, ...o }, q); return typeof r === "string" && re.test(r) ? r : null; };

check("accepts a faithful rewrite", typeof validateEasyWording(good, q) === "object");
check("rejects a computed result in the plan (21 ÷ 1.05 = 20)", reject({ plan: ["Take 21.0 and divide by 1.05.", "That gives 20."] }, /not printed/) !== null);
check("rejects an invented number (7)", reject({ plan: ["Take the 2020 number.", "Add 7 to it."] }, /not printed/) !== null);
check("rejects when a stem figure disappears (the 5%)", reject({ easyStem: "Picture a staircase from 2015 up to 2020. Spending in Centro grew a little between 2015 and 2020. What was it in 2015?" }, /lost the figure/) !== null);
check("rejects naming an option letter", reject({ plan: ["Take the 2020 number.", "Divide by 1.05, which is option B."] }, /option letter/) !== null);
check("rejects a plan that is too short", reject({ plan: ["Divide."] }, /2-5/) !== null);
check("rejects a wrong shape", typeof validateEasyWording({ easyStem: 1 }, q) === "string" && typeof validateEasyWording(null, q) === "string");
check("a printed table figure and a growth factor are allowed", typeof validateEasyWording({ ...good, plan: ["Read 21.0 in the Centro row.", "Divide it by 1.05."] }, q) === "object");
check("rejects handing over the answer figure when it is not printed", reject({ whatToFind: "The answer is 20 million euros for Centro in 2015." }, /answer|not printed/) !== null);

// prompt
const en = buildSimplifyPrompt(q), pt = buildSimplifyPrompt({ ...q, language: "pt-PT" });
check("prompt: rules, question and table are included", /12-year-old/.test(en.system) && /NEVER write a computed result/.test(en.system) && en.user.includes(q.stem) && en.user.includes("33.6"));
check("prompt: pt-PT asks for European Portuguese", /European Portuguese/.test(pt.system) && !/European Portuguese/.test(en.system));
check("prompt does not hand the model an answer letter", !/answer[:=]\s*B/i.test(en.user));
check("cache key changes with the stem and the id", easyCacheKey(q) !== easyCacheKey({ ...q, stem: q.stem + " " }) && easyCacheKey(q) !== easyCacheKey({ ...q, id: "t-2" }));

// route with a mocked LLM (BYOK path, no session needed)
const { POST } = await import("../src/app/api/simplify/route.ts");
const replies = [JSON.stringify({ easyStem: "bad", whatToFind: "x", plan: ["a"] }), JSON.stringify(good)];
let calls = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: replies[calls++] ?? "{}" } }] }), { status: 200 });
const req = (body) => new Request("http://x/api/simplify", { method: "POST", headers: { "x-llm-key": "k" }, body: JSON.stringify(body) });
const ok = await POST(req({ question: q }));
const okBody = await ok.json();
check("route: bad first draft, valid second draft returned (one retry)", ok.status === 200 && okBody.easyStem === good.easyStem && calls === 2, `status=${ok.status} calls=${calls}`);
calls = 0; replies[1] = JSON.stringify({ ...good, plan: ["Divide 21.0 by 1.05.", "That gives 20."] });
const bad = await POST(req({ question: q }));
check("route: two bad drafts give 502 and nothing is shown", bad.status === 502 && calls === 2);
const notNum = await POST(req({ question: { ...q, topic: "ai-act" } }));
check("route: rejects a non-numerical question", notNum.status === 400);
const noAuth = await POST(new Request("http://x/api/simplify", { method: "POST", body: "{}" })).catch(() => null);
check("route: refuses a call with no key and no session", noAuth === null || noAuth.status === 401);
globalThis.fetch = realFetch;

// wiring
const mock = fs.readFileSync("src/components/MockRunner.tsx", "utf8");
check("mock runner: toggle only for the numerical topic, marks answers assisted", /topic === "numerical" && \(/.test(mock) && /assisted: true/.test(mock) && /EasyWording question=\{current\}/.test(mock));
const prog = fs.readFileSync("src/lib/useProgress.ts", "utf8");
check("progress tracker skips assisted answers", /!r\.assisted/.test(prog));
process.exit(fail ? 1 : 0);
