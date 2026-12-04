import type { ChoiceKey, Choices, QuestionTable } from "@/lib/types";
import { evaluateExpression } from "@/lib/calcEval";

// Deterministic post-generation guard for NUMERICAL items.
//
// The LLM is untrusted. Two failures got through the older, tolerance-based
// gates in questionSchema.ts:
//   1. Silent rounding: the table prints 14.8 and 12.6 (exact ratio 74/63) but
//      the options were built from 14/12 = 7/6. The old fraction gate accepted
//      any value within 3%, so 7/6 passed and the true answer was missing.
//   2. Base-year mismatch: the table column is labelled 2020, the stem gives
//      growth from 2015 to 2020, and the key multiplies the 2020 figure by
//      (1 + growth) as if it were the 2015 baseline.
//
// This module checks the item with EXACT rational arithmetic (BigInt), traces
// every number in answerExpression back to a table cell or the stem, and walks
// the expression tree for the growth-factor/base-year mistake. Every check
// returns a short reason string so the caller can log it and feed it into a
// regeneration prompt. null means the item passed.

// ---------- gcd + exact rationals ----------------------------------------

/** Greatest common divisor of two integers (always >= 0). gcd(0, 0) = 0. */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    [x, y] = [y, x % y];
  }
  return x;
}

export interface Rat {
  n: bigint; // numerator (carries the sign)
  d: bigint; // denominator, always > 0, reduced
}

function rat(n: bigint, d: bigint): Rat | null {
  if (d === 0n) return null;
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcdBig(n, d) || 1n;
  return { n: n / g, d: d / g };
}

const ratAdd = (a: Rat, b: Rat) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
const ratSub = (a: Rat, b: Rat) => rat(a.n * b.d - b.n * a.d, a.d * b.d);
const ratMul = (a: Rat, b: Rat) => rat(a.n * b.n, a.d * b.d);
const ratDiv = (a: Rat, b: Rat) => (b.n === 0n ? null : rat(a.n * b.d, a.d * b.n));
const ratEq = (a: Rat, b: Rat) => a.n === b.n && a.d === b.d;
const ratToNumber = (a: Rat) => Number(a.n) / Number(a.d);

/** "14.8" -> 148/10 -> 74/5. Decimal point only; no exponent notation. */
function parseDecimal(text: string): Rat | null {
  const m = text.match(/^(\d*)(?:\.(\d+))?$/);
  if (!m || (m[1] === "" && m[2] === undefined)) return null;
  const whole = m[1] || "0";
  const frac = m[2] ?? "";
  return rat(BigInt(whole + frac), 10n ** BigInt(frac.length));
}

// ---------- expression tree ----------------------------------------------

type Node =
  | { k: "num"; text: string; v: Rat }
  | { k: "neg"; e: Node }
  | { k: "bin"; op: "+" | "-" | "*" | "/" | "^"; l: Node; r: Node };

const MAX_EXPR_LEN = 240;

/** Parse + - × ÷ * / ^ ( ) and decimal literals. Returns null for anything else (√, %, words). */
export function parseExpression(input: string): Node | null {
  const src = input
    .replace(/,/g, ".")
    .replace(/[\u2212\u2013\u2014]/g, "-")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\s+/g, "");
  if (src.length === 0 || src.length > MAX_EXPR_LEN) return null;
  let pos = 0;
  const peek = () => src[pos];

  function expr(): Node | null {
    let left = term();
    while (left && (peek() === "+" || peek() === "-")) {
      const op = src[pos++] as "+" | "-";
      const right = term();
      if (!right) return null;
      left = { k: "bin", op, l: left, r: right };
    }
    return left;
  }
  function term(): Node | null {
    let left = unary();
    while (left && (peek() === "*" || peek() === "/")) {
      const op = src[pos++] as "*" | "/";
      const right = unary();
      if (!right) return null;
      left = { k: "bin", op, l: left, r: right };
    }
    return left;
  }
  function unary(): Node | null {
    if (peek() === "-") {
      pos++;
      const e = unary();
      return e ? { k: "neg", e } : null;
    }
    if (peek() === "+") {
      pos++;
      return unary();
    }
    return power();
  }
  function power(): Node | null {
    const base = atom();
    if (base && peek() === "^") {
      pos++;
      const exp = unary();
      return exp ? { k: "bin", op: "^", l: base, r: exp } : null;
    }
    return base;
  }
  function atom(): Node | null {
    if (peek() === "(") {
      pos++;
      const e = expr();
      if (!e || peek() !== ")") return null;
      pos++;
      return e;
    }
    const m = src.slice(pos).match(/^(\d+\.?\d*|\.\d+)/);
    if (!m) return null;
    const v = parseDecimal(m[1].startsWith(".") ? "0" + m[1] : m[1].replace(/\.$/, ""));
    if (!v) return null;
    pos += m[1].length;
    return { k: "num", text: m[1], v };
  }

  const tree = expr();
  return tree && pos === src.length ? tree : null;
}

/** Exact value of the tree, or null (division by zero, non-integer or huge exponent). */
export function evalExact(node: Node): Rat | null {
  switch (node.k) {
    case "num":
      return node.v;
    case "neg": {
      const e = evalExact(node.e);
      return e ? { n: -e.n, d: e.d } : null;
    }
    case "bin": {
      const l = evalExact(node.l);
      const r = evalExact(node.r);
      if (!l || !r) return null;
      if (node.op === "+") return ratAdd(l, r);
      if (node.op === "-") return ratSub(l, r);
      if (node.op === "*") return ratMul(l, r);
      if (node.op === "/") return ratDiv(l, r);
      // "^": integer exponent only
      if (r.d !== 1n || r.n > 20n || r.n < -20n) return null;
      const e = r.n < 0n ? -r.n : r.n;
      const p = rat(l.n ** e, l.d ** e);
      return p && r.n < 0n ? ratDiv({ n: 1n, d: 1n }, p) : p;
    }
  }
}

function leaves(node: Node): { text: string; v: Rat }[] {
  if (node.k === "num") return [{ text: node.text, v: node.v }];
  if (node.k === "neg") return leaves(node.e);
  return [...leaves(node.l), ...leaves(node.r)];
}

// ---------- numbers printed in the table and stem --------------------------

/** Every numeric reading of a printed token. A lone comma is a decimal comma (pt-PT); "19 330" is 19330. */
function tokenValues(token: string): number[] {
  const t = token.replace(/[\s\u00a0]/g, "");
  const out = new Set<number>();
  const push = (s: string) => {
    const v = Number(s);
    if (Number.isFinite(v)) out.add(v);
  };
  const dots = (t.match(/\./g) || []).length;
  const commas = (t.match(/,/g) || []).length;
  if (dots && commas) {
    // the last separator is the decimal one
    if (t.lastIndexOf(",") > t.lastIndexOf(".")) push(t.replace(/\./g, "").replace(",", "."));
    else push(t.replace(/,/g, ""));
  } else if (commas) {
    if (commas === 1) push(t.replace(",", ".")); // decimal comma
    push(t.replace(/,/g, "")); // thousands comma
  } else if (dots > 1) {
    push(t.replace(/\./g, "")); // 1.234.567
  } else {
    push(t);
    if (dots === 1 && /^\d{1,3}\.\d{3}$/.test(t)) push(t.replace(".", "")); // 19.330 as thousands
  }
  return [...out];
}

/** One reading per token: a lone . or , is the decimal separator; repeated ones are thousands. */
function parseOne(token: string): number | null {
  const t = token.replace(/[\s\u00a0]/g, "");
  const dots = (t.match(/\./g) || []).length;
  const commas = (t.match(/,/g) || []).length;
  let v: number;
  if (dots && commas) {
    v = t.lastIndexOf(",") > t.lastIndexOf(".") ? Number(t.replace(/\./g, "").replace(",", ".")) : Number(t.replace(/,/g, ""));
  } else if (dots + commas === 0) {
    v = Number(t);
  } else if (dots + commas > 1) {
    v = Number(t.replace(/[.,]/g, ""));
  } else {
    // a lone separator is a decimal separator: the prompts print thousands with a space (19 330)
    v = Number(t.replace(",", "."));
  }
  return Number.isFinite(v) ? v : null;
}

/** Last number printed in a text, read with parseOne. */
function lastNumber(text: string): number | null {
  const all = text.match(NUMBER_TOKEN) ?? [];
  return all.length ? parseOne(all[all.length - 1]) : null;
}

const NUMBER_TOKEN = /\d{1,3}(?:[ \u00a0]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?/g;

/** All numeric values printed in a text (negatives are read as positive magnitudes). */
export function numbersIn(text: string): number[] {
  const out: number[] = [];
  for (const m of text.match(NUMBER_TOKEN) ?? []) out.push(...tokenValues(m));
  return out;
}

const close = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

// ---------- year labels ----------------------------------------------------

const LABEL = String.raw`(?:(?:19|20)\d{2}|(?:Year|Ano)\s*\d+)`;
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, "");

/** The start/end period named by a growth statement in the stem, if any. */
export function growthWindow(stem: string): { start?: string; end: string } | null {
  const both = [
    new RegExp(String.raw`(?:between|entre)\s+(${LABEL})\s+(?:and|e)\s+(${LABEL})`, "i"),
    new RegExp(String.raw`(?:from|de|desde)\s+(${LABEL})\s+(?:to|a|até|ate)\s+(${LABEL})`, "i"),
  ];
  for (const re of both) {
    const m = stem.match(re);
    if (m) return { start: norm(m[1]), end: norm(m[2]) };
  }
  const single = stem.match(new RegExp(String.raw`(?:\bto|\bpara\s+o?|\baté\s+a?o?)\s+(${LABEL})`, "i"));
  return single ? { end: norm(single[1]) } : null;
}

interface Cell {
  values: number[];
  text: string;
  tags: Set<string>; // normalised year labels from the column header and the row label
}

function indexCells(table: QuestionTable | undefined): Cell[] {
  if (!table) return [];
  const labelRe = new RegExp(LABEL, "gi");
  const cells: Cell[] = [];
  table.rows.forEach((row) => {
    row.forEach((text, c) => {
      const values = numbersIn(String(text));
      if (values.length === 0) return;
      const tags = new Set<string>();
      for (const src of [table.headers[c] ?? "", c > 0 ? String(row[0] ?? "") : ""]) {
        for (const m of src.match(labelRe) ?? []) tags.add(norm(m));
      }
      cells.push({ values, text: String(text), tags });
    });
  });
  return cells;
}

const TRANSFORMS: ((s: number) => number)[] = [
  (s) => s,
  (s) => s / 100,
  (s) => s * 100,
  (s) => s / 1000,
  (s) => s * 1000,
  (s) => s / 1e6,
  (s) => s * 1e6,
];
const matchesSource = (lit: number, source: number) => TRANSFORMS.some((t) => close(lit, t(source)));
const GROWTH_FORMS: ((s: number) => number)[] = [(s) => 1 + s / 100, (s) => 1 - s / 100, (s) => 1 + s, (s) => 1 - s];
const ALLOWED_CONSTANTS = [0, 1, 2, 3, 4, 10, 100, 1000, 10000, 1000000];

// ---------- the guard ------------------------------------------------------

export interface NumericalGuardInput {
  choices: Choices;
  answer: ChoiceKey;
  answerExpression?: string;
  workedSolution: string;
  stem: string;
  table?: QuestionTable;
}

const CHOICE_ORDER: ChoiceKey[] = ["A", "B", "C", "D", "E"];
const FRACTION = /^\s*([+-]?\d+)\s*\/\s*(\d+)\s*$/;
const stripYears = (s: string) => s.replace(/\b(?:19|20)\d{2}\b/g, " ");

function printedDecimals(label: string): number {
  const m = label.replace(/[\s\u00a0]/g, "").match(/[.,](\d+)(?!.*\d)/);
  return m ? m[1].length : 0;
}

/** Plain numeric value of an option, ignoring units. Fractions are exact. null if non-numeric. */
function optionValue(label: string): Rat | number | null {
  const f = label.match(FRACTION);
  if (f) return rat(BigInt(f[1]), BigInt(f[2]));
  const cleaned = label.replace(/[\u2212\u2013\u2014]/g, "-");
  const tok = cleaned.match(/-?\d{1,3}(?:[ \u00a0]\d{3})+(?:[.,]\d+)?|-?\d+(?:[.,]\d+)?/);
  if (!tok) return null;
  const v = parseOne(tok[0].replace("-", ""));
  return v === null ? null : (tok[0].startsWith("-") ? -1 : 1) * v;
}

/** The option text without its digits and separators: "25 percentage points" -> "percentage points". */
function unitSignature(label: string): string {
  return label.toLowerCase().replace(/[\d\s.,/+\-\u2212\u00a0]+/g, " ").replace(/\s+/g, " ").trim();
}

function isGrowthFactor(node: Node, rates: number[]): boolean {
  if (node.k === "bin" && node.op === "^") return isGrowthFactor(node.l, rates);
  const ls = leaves(node);
  const value = evalExact(node);
  if (!value) return false;
  const v = ratToNumber(value);
  if (!rates.some((g) => GROWTH_FORMS.some((f) => close(v, f(g))))) return false;
  // a bare literal like 1.05, or a bracket built from 1 and a rate such as (1+0.05)
  return ls.length === 1 || ls.some((l) => l.text === "1");
}

function containsLeaf(node: Node, pred: (v: number) => boolean): boolean {
  return leaves(node).some((l) => pred(ratToNumber(l.v)));
}

/**
 * Returns a reason string when the item must be rejected, or null when it passes.
 * Requires answerExpression whenever the keyed option is a number or fraction.
 */
export function numericalGuard(i: NumericalGuardInput): string | null {
  const present = CHOICE_ORDER.filter((k) => typeof i.choices[k] === "string" && (i.choices[k] as string).trim());

  // 1. Duplicate options (text, then value).
  const seen = new Map<string, ChoiceKey>();
  for (const k of present) {
    const key = (i.choices[k] as string).trim().toLowerCase().replace(/\s+/g, " ");
    const prev = seen.get(key);
    if (prev) return `options ${prev} and ${k} are identical`;
    seen.set(key, k);
  }
  const values = present.map((k) => ({ k, v: optionValue(i.choices[k] as string) }));
  for (let a = 0; a < values.length; a++) {
    for (let b = a + 1; b < values.length; b++) {
      const x = values[a].v;
      const y = values[b].v;
      if (x === null || y === null) continue;
      // compound options ("32,1%, i.e. 1,05 times") differ in a second figure; only exact text duplicates apply
      const multi = (k: ChoiceKey) => !FRACTION.test(i.choices[k] as string) && ((i.choices[k] as string).match(NUMBER_TOKEN) ?? []).length > 1;
      if (multi(values[a].k) || multi(values[b].k)) continue;
      // "25%" and "25 percentage points" share a value on purpose (the percent vs
      // percentage-point trap), so equal values only clash when the unit text matches.
      if (unitSignature(i.choices[values[a].k] as string) !== unitSignature(i.choices[values[b].k] as string)) continue;
      const same =
        typeof x !== "number" && typeof y !== "number"
          ? ratEq(x, y)
          : close(typeof x === "number" ? x : ratToNumber(x), typeof y === "number" ? y : ratToNumber(y));
      if (same) return `options ${values[a].k} and ${values[b].k} have the same value`;
    }
  }

  // 2. Every fraction option must be fully simplified (gcd = 1, positive denominator).
  for (const k of present) {
    const f = (i.choices[k] as string).match(FRACTION);
    if (!f) continue;
    const p = Number(f[1]);
    const q = Number(f[2]);
    if (q === 0 || gcd(p, q) !== 1) {
      return `option ${k} (${p}/${q}) is not fully simplified (gcd ${gcd(p, q)}): multiply the table decimals up to integers and divide by the exact GCD`;
    }
  }

  const keyedLabel = (i.choices[i.answer] as string) ?? "";
  const keyedValue = optionValue(keyedLabel);
  const expression = (i.answerExpression ?? "").trim();

  // 3. Option E integrity: a keyed "cannot be determined" item must not compute anything.
  if (keyedValue === null) {
    if (expression) return `keyed option ${i.answer} says the value cannot be determined, but answerExpression computes one`;
    // quoting table or stem figures is fine; a figure that is NOT printed there is a computed result
    const printed = [...indexCells(i.table).flatMap((c) => c.values), ...numbersIn(i.stem)];
    const computed = numbersIn(stripYears(i.workedSolution)).filter((n) => !printed.some((s) => close(n, s)));
    if (computed.length > 0) {
      return `keyed option ${i.answer} says the value cannot be determined, but the worked solution contains a computed figure (${computed[0]})`;
    }
    return null;
  }

  // From here the keyed option is a number or fraction.
  if (!expression) return "keyed option is numeric but answerExpression is missing";

  // Silent-rounding guard 1: the expression must be built from printed figures only.
  const tree = parseExpression(expression);
  if (!tree) {
    // unusual syntax (e.g. a square root): fall back to a float check against the keyed value
    return floatFallback(expression, keyedLabel, keyedValue);
  }
  const exact = evalExact(tree);
  if (!exact) return "answerExpression cannot be evaluated exactly (division by zero or a non-integer power)";

  const cells = indexCells(i.table);
  const stemNumbers = numbersIn(i.stem);
  const sourceNumbers = [...cells.flatMap((c) => c.values), ...stemNumbers];
  const lits = leaves(tree);
  for (const l of lits) {
    const v = ratToNumber(l.v);
    const ok =
      ALLOWED_CONSTANTS.some((c) => close(v, c)) ||
      sourceNumbers.some((s) => matchesSource(v, s) || GROWTH_FORMS.some((f) => close(v, f(s))));
    if (!ok) {
      const near = sourceNumbers.find((s) => Math.abs(s - v) / Math.max(1, Math.abs(s)) < 0.1);
      return `answerExpression uses ${l.text}, which is not printed in the table or stem${
        near !== undefined ? ` (the table has ${near}: was it rounded?)` : ""
      }`;
    }
  }

  // Compound options ("32,1%, i.e. 1,05 times") carry several figures. Their per-component
  // consistency is checked by reconcileNumericalAnswer, so only provenance and base-year apply.
  const isCompound = !FRACTION.test(keyedLabel) && (keyedLabel.match(NUMBER_TOKEN) ?? []).length > 1;
  if (isCompound) return baseYearReason(tree, i.stem, indexCells(i.table));

  // Silent-rounding guard 2: the key must equal the EXACT value, not an approximation.
  const reduced = `${exact.n}${exact.d === 1n ? "" : "/" + exact.d}`;
  if (typeof keyedValue !== "number") {
    if (!ratEq(keyedValue, exact)) {
      return `keyed fraction ${keyedLabel.trim()} is not the exact value of answerExpression (exact reduced result ${reduced}); table decimals were probably rounded`;
    }
    // the worked solution must END on that same fraction
    const end = i.workedSolution.replace(/[\s.]+$/, "").match(/([+-]?\d+)\s*\/\s*(\d+)$/);
    if (end) {
      const wsRat = rat(BigInt(end[1]), BigInt(end[2]));
      if (!wsRat || !ratEq(wsRat, exact)) return `worked solution ends on ${end[0]}, which differs from the keyed fraction ${keyedLabel.trim()}`;
    } else {
      return "worked solution does not end on the simplified fraction";
    }
  } else {
    const dec = printedDecimals(keyedLabel);
    const tol = 0.5 * Math.pow(10, -dec) * (1 + 1e-9);
    const trueValue = ratToNumber(exact);
    if (Math.abs(trueValue - keyedValue) > tol) {
      return `keyed value ${keyedValue} differs from the exact result ${trueValue} by more than rounding to ${dec} decimals`;
    }
    // the worked solution's final figure must agree with the key within rounding
    const wsFinal = lastNumber(i.workedSolution.replace(/[\s.]+$/, ""));
    if (wsFinal !== null) {
      const wsDec = printedDecimals(i.workedSolution.replace(/[\s.]+$/, "").match(/[\d\s.,]+$/)?.[0] ?? "");
      const wsTol = 0.5 * Math.pow(10, -dec) + 0.5 * Math.pow(10, -wsDec);
      if (Math.abs(wsFinal - Math.abs(keyedValue)) > wsTol && Math.abs(wsFinal - keyedValue) > wsTol) {
        return `worked solution ends on ${wsFinal}, which does not match the keyed value ${keyedValue}`;
      }
    }
  }

  // Worked-solution audit: every table figure used must be quoted unrounded.
  const solutionNumbers = numbersIn(i.workedSolution);
  for (const l of lits) {
    const v = ratToNumber(l.v);
    if (ALLOWED_CONSTANTS.some((c) => close(v, c))) continue;
    const sources = sourceNumbers.filter((s) => matchesSource(v, s) || GROWTH_FORMS.some((f) => close(v, f(s))));
    const quoted = solutionNumbers.some((n) => close(n, v) || sources.some((s) => close(n, s)));
    if (!quoted) {
      return `worked solution never quotes the exact figure ${sources[0] ?? l.text} that answerExpression uses`;
    }
  }

  // Base-year alignment: growth must not be applied to a figure from the end period.
  return baseYearReason(tree, i.stem, cells);
}

function floatFallback(expression: string, keyedLabel: string, keyedValue: Rat | number): string | null {
  const v = evaluateExpression(expression.replace(/,/g, "."));
  if (v === null) return "answerExpression cannot be evaluated";
  if (typeof keyedValue !== "number") {
    return Math.abs(v - ratToNumber(keyedValue)) <= 1e-9 * Math.max(1, Math.abs(v))
      ? null
      : `keyed fraction ${keyedLabel.trim()} is not the exact value of answerExpression`;
  }
  const tol = 0.5 * Math.pow(10, -printedDecimals(keyedLabel)) * (1 + 1e-9);
  return Math.abs(v - keyedValue) <= tol ? null : `keyed value ${keyedValue} differs from the exact result ${v}`;
}

/**
 * Bug 2: a growth rate "between 2015 and 2020" must be applied to the 2015
 * figure, never multiplied onto a figure the table already labels 2020 (and a
 * 2015 figure must never be divided by it).
 */
function baseYearReason(tree: Node, stem: string, cells: Cell[]): string | null {
  const win = growthWindow(stem);
  if (!win) return null;
  const rates = (stem.match(/(\d+(?:[.,]\d+)?)\s*%/g) ?? []).flatMap((m) => numbersIn(m));
  if (rates.length === 0) return null;

  // A literal "belongs to" a period only when every table cell it matches carries that period.
  const periodOf = (lit: number): { only: "start" | "end" | null } => {
    const hits = cells.filter((c) => c.values.some((s) => matchesSource(lit, s)));
    if (hits.length === 0) return { only: null };
    const inEnd = hits.every((c) => c.tags.has(win.end) && !(win.start && c.tags.has(win.start)));
    const inStart = !!win.start && hits.every((c) => c.tags.has(win.start!) && !c.tags.has(win.end));
    return { only: inEnd ? "end" : inStart ? "start" : null };
  };

  let reason: string | null = null;
  const walk = (n: Node) => {
    if (reason || n.k === "num") return;
    if (n.k === "neg") return walk(n.e);
    if (n.op === "*") {
      for (const [factor, other] of [[n.l, n.r], [n.r, n.l]] as [Node, Node][]) {
        if (isGrowthFactor(factor, rates) && containsLeaf(other, (v) => periodOf(v).only === "end")) {
          reason = `base-year mismatch: the growth factor is multiplied onto a figure from the ${win.end} column/row, which already includes that growth; use the ${win.start ?? "earlier period"} figure, or divide the ${win.end} figure by (1 + rate)`;
          return;
        }
      }
    }
    if (n.op === "/" && win.start && isGrowthFactor(n.r, rates) && containsLeaf(n.l, (v) => periodOf(v).only === "start")) {
      reason = `base-year mismatch: a ${win.start} figure is divided by the growth factor, but ${win.start} is the starting period`;
      return;
    }
    walk(n.l);
    walk(n.r);
  };
  walk(tree);
  return reason;
}

/** Every number printed in the table cells and the stem (all readings of each token). */
export function printedNumbers(table: QuestionTable | undefined, stem: string): number[] {
  return [...indexCells(table).flatMap((c) => c.values), ...numbersIn(stem)];
}

/**
 * True when a figure is printed in the table or stem, or is a plain conversion of one
 * (a percent as a decimal, a growth factor such as 1.05, a thousand or million).
 * Used to stop a simplified explanation from quoting a computed result.
 */
export function figureIsTraceable(value: number, sources: number[]): boolean {
  return (
    ALLOWED_CONSTANTS.some((c) => close(value, c)) ||
    sources.some((s) => matchesSource(value, s) || GROWTH_FORMS.some((f) => close(value, f(s))))
  );
}
