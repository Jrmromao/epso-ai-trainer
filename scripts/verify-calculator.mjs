// Verifies the on-screen calculator's expression evaluator.
// Run: npx tsx scripts/verify-calculator.mjs
import { evaluateExpression, formatResult, toggleLastSign } from "../src/lib/calcEval.ts";

let fail = 0;
const check = (n, c, extra = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${extra ? " — " + extra : ""}`); if (!c) fail++; };
const ev = (s) => { const v = evaluateExpression(s); return v === null ? null : formatResult(v); };

// The exact expression in the exam screenshot.
check("(14560×4.5)-(14729×4.42) = 417.82", ev("(14560×4.5)-(14729×4.42)") === "417.82", String(ev("(14560×4.5)-(14729×4.42)")));
check("railway item 477×0.18 = 85.86", ev("477×0.18") === "85.86");
check("precedence 2+3×4 = 14", ev("2+3×4") === "14");
check("parentheses (2+3)×4 = 20", ev("(2+3)×4") === "20");
check("unclosed paren (2+3 = 5", ev("(2+3") === "5");
check("power 2^10 = 1024", ev("2^10") === "1024");
check("-2^2 = -4", ev("-2^2") === "-4");
check("2^-1 = 0.5", ev("2^-1") === "0.5");
check("√81 = 9", ev("√81") === "9");
check("√(16+9) = 5", ev("√(16+9)") === "5");
check("float noise 0.1+0.2 = 0.3", ev("0.1+0.2") === "0.3");
check("divide 7÷2 = 3.5", ev("7÷2") === "3.5");
check("ASCII * and / accepted", ev("6*7/2") === "21");
check("divide by zero -> null", evaluateExpression("5÷0") === null);
check("√ of negative -> null", evaluateExpression("√(0-4)") === null);
check("garbage -> null", evaluateExpression("2++×") === null && evaluateExpression("abc") === null && evaluateExpression("") === null);
check("no code execution", evaluateExpression("process.exit()") === null && evaluateExpression("1;2") === null);
check("overlong input rejected", evaluateExpression("1+".repeat(200) + "1") === null);
check("± wraps trailing number", toggleLastSign("5+3") === "5+(-3)");
check("± unwraps", toggleLastSign("5+(-3)") === "5+3");
check("± on empty is a no-op", toggleLastSign("") === "");

// Keyboard mapping
import { keyToAction } from "../src/lib/calcKeys.ts";
const tok = (k, m) => { const a = keyToAction(k, m); return a && a.type === "append" ? a.token : a && a.type; };
check("digits and brackets map to themselves", tok("7") === "7" && tok("(") === "(" && tok(")") === ")");
check("+ - ^ . map to themselves", tok("+") === "+" && tok("-") === "-" && tok("^") === "^" && tok(".") === ".");
check("* and x map to ×, / to ÷", tok("*") === "×" && tok("x") === "×" && tok("/") === "÷");
check("decimal comma (pt keyboard) maps to a point", tok(",") === ".");
check("r maps to the square root", tok("r") === "√");
check("Enter and = evaluate", tok("Enter") === "equals" && tok("=") === "equals");
check("Backspace, Escape, arrows", tok("Backspace") === "backspace" && tok("Escape") === "clear" && tok("ArrowUp") === "previous" && tok("ArrowDown") === "next");
check("letters and F-keys are ignored", keyToAction("a") === null && keyToAction("F5") === null && keyToAction("Tab") === null);
check("Ctrl/Cmd combinations are left alone", keyToAction("c", { ctrl: true }) === null && keyToAction("v", { meta: true }) === null && keyToAction("5", { ctrl: true }) === null);
process.exit(fail ? 1 : 0);
