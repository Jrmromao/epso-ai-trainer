// Expression evaluator for the on-screen exam calculator. No eval(): a small
// recursive-descent parser over + - × ÷ ^ √ and parentheses.
//
//   expr   := term (('+' | '-') term)*
//   term   := unary (('×' | '÷') unary)*
//   unary  := ('-' | '+') unary | power
//   power  := atom ('^' unary)?          (right-associative, so -2^2 = -4)
//   atom   := number | '(' expr ')' | '√' atom

const MAX_LEN = 200;

export function evaluateExpression(input: string): number | null {
  const src = closeParentheses(input)
    .replace(/\*/g, "×")
    .replace(/\//g, "÷")
    .replace(/\s+/g, "");
  if (src.length === 0 || src.length > MAX_LEN) return null;

  let pos = 0;
  const peek = () => src[pos];

  function expr(): number {
    let v = term();
    while (peek() === "+" || peek() === "-") {
      const op = src[pos++];
      const r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  function term(): number {
    let v = unary();
    while (peek() === "×" || peek() === "÷") {
      const op = src[pos++];
      const r = unary();
      if (op === "÷" && r === 0) throw new Error("div0");
      v = op === "×" ? v * r : v / r;
    }
    return v;
  }
  function unary(): number {
    if (peek() === "-") { pos++; return -unary(); }
    if (peek() === "+") { pos++; return unary(); }
    return power();
  }
  function power(): number {
    const base = atom();
    if (peek() === "^") { pos++; return Math.pow(base, unary()); }
    return base;
  }
  function atom(): number {
    const c = peek();
    if (c === "(") {
      pos++;
      const v = expr();
      if (peek() !== ")") throw new Error("paren");
      pos++;
      return v;
    }
    if (c === "√") {
      pos++;
      const v = atom();
      if (v < 0) throw new Error("sqrt");
      return Math.sqrt(v);
    }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(src.slice(pos));
    if (!m) throw new Error("syntax");
    pos += m[0].length;
    return parseFloat(m[0]);
  }

  try {
    const v = expr();
    if (pos !== src.length || !Number.isFinite(v)) return null;
    return v;
  } catch {
    return null;
  }
}

/** Append the ')' needed to balance the expression (so "(2+3" still evaluates). */
export function closeParentheses(s: string): string {
  let open = 0;
  for (const ch of s) {
    if (ch === "(") open++;
    else if (ch === ")" && open > 0) open--;
  }
  return s + ")".repeat(open);
}

/** Show at most 12 significant digits and drop float noise (0.1+0.2 -> 0.3). */
export function formatResult(n: number): string {
  return String(parseFloat(n.toPrecision(12)));
}

/** ± key: flip the sign of the number at the end of the expression. */
export function toggleLastSign(s: string): string {
  const wrapped = /\(-(\d+\.?\d*|\.\d+)\)$/.exec(s);
  if (wrapped) return s.slice(0, wrapped.index) + wrapped[1];
  const num = /(\d+\.?\d*|\.\d+)$/.exec(s);
  if (num) return s.slice(0, num.index) + "(-" + num[1] + ")";
  return s;
}
