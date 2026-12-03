"use client";

import { useRef, useState } from "react";
import { evaluateExpression, formatResult, toggleLastSign } from "@/lib/calcEval";

// On-screen calculator modelled on the one in the real EPSO numerical test:
// expression entry with parentheses, x^y, square root, +/-, backspace, AC and
// up/down to recall earlier expressions. Practising with it trains the real
// conditions. Pure client state, no persistence.

const OPERATORS = "+-×÷^";

export default function Calculator({ showHeader = true, floating = false }: { showHeader?: boolean; floating?: boolean }) {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState<string | null>(null); // shown after "="
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null); // index into history while browsing
  const rootRef = useRef<HTMLDivElement>(null);

  // After "=", typing a digit starts fresh; typing an operator continues from the result.
  function append(token: string) {
    setCursor(null);
    setExpr((cur) => {
      if (result !== null) {
        setResult(null);
        if (OPERATORS.includes(token)) return result + token;
        return token === ")" ? cur : token;
      }
      return cur + token;
    });
  }

  function backspace() {
    setCursor(null);
    if (result !== null) { setResult(null); return; }
    setExpr((cur) => cur.slice(0, -1));
  }

  function clearAll() {
    setExpr("");
    setResult(null);
    setCursor(null);
  }

  function sign() {
    setResult(null);
    setExpr((cur) => toggleLastSign(result !== null ? result : cur));
  }

  function equals() {
    if (result !== null || expr.trim() === "") return;
    const v = evaluateExpression(expr);
    if (v === null) { setResult("Error"); return; }
    setResult(formatResult(v));
    setHistory((h) => (h[h.length - 1] === expr ? h : [...h, expr].slice(-30)));
  }

  function browse(dir: -1 | 1) {
    if (history.length === 0) return;
    const next =
      cursor === null
        ? dir === -1 ? history.length - 1 : null
        : cursor + dir;
    if (next === null || next < 0) return;
    setResult(null);
    if (next >= history.length) { setCursor(null); setExpr(""); return; }
    setCursor(next);
    setExpr(history[next]);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const k = e.key;
    if (/^[0-9.()]$/.test(k)) append(k);
    else if (k === "+" || k === "-" || k === "^") append(k);
    else if (k === "*" || k === "x") append("×");
    else if (k === "/") append("÷");
    else if (k === "Enter" || k === "=") equals();
    else if (k === "Backspace") backspace();
    else if (k === "Escape") clearAll();
    else if (k === "ArrowUp") browse(-1);
    else if (k === "ArrowDown") browse(1);
    else return;
    e.preventDefault();
  }

  type Key = { label: string; onClick: () => void; kind?: "op" | "fn" | "eq"; span?: number };
  const keys: Key[] = [
    { label: "^", onClick: () => browse(-1), kind: "fn" },
    { label: "v", onClick: () => browse(1), kind: "fn" },
    { label: "(", onClick: () => append("("), kind: "fn" },
    { label: ")", onClick: () => append(")"), kind: "fn" },
    { label: "±", onClick: sign, kind: "fn" },
    { label: "xʸ", onClick: () => append("^"), kind: "fn" },
    { label: "√", onClick: () => append("√"), kind: "fn" },
    { label: "÷", onClick: () => append("÷"), kind: "op" },
    { label: "7", onClick: () => append("7") },
    { label: "8", onClick: () => append("8") },
    { label: "9", onClick: () => append("9") },
    { label: "×", onClick: () => append("×"), kind: "op" },
    { label: "4", onClick: () => append("4") },
    { label: "5", onClick: () => append("5") },
    { label: "6", onClick: () => append("6") },
    { label: "−", onClick: () => append("-"), kind: "op" },
    { label: "1", onClick: () => append("1") },
    { label: "2", onClick: () => append("2") },
    { label: "3", onClick: () => append("3") },
    { label: "+", onClick: () => append("+"), kind: "op" },
    { label: "0", onClick: () => append("0") },
    { label: ".", onClick: () => append(".") },
    { label: "=", onClick: equals, kind: "eq", span: 2 },
  ];
  // The two history keys read as arrows on screen but keep a text label for tests/a11y.
  const display = (l: string) => (l === "^" ? "⌃" : l === "v" ? "⌄" : l);
  const ariaLabel = (l: string) =>
    l === "^" ? "Previous expression" : l === "v" ? "Next expression" : l === "xʸ" ? "Power" : l === "√" ? "Square root" : l;

  const expressionLine = result !== null ? expr : "";
  const mainLine = result !== null ? result : expr === "" ? "0" : expr;

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label="Calculator"
      className={floating ? "w-full outline-none focus:ring-2 focus:ring-inset focus:ring-blue-400" : "w-64 rounded-lg border border-neutral-300 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-400"}
    >
      {showHeader && (
        <div className="rounded-t-lg bg-black px-3 py-2 text-center text-xs font-semibold tracking-wide text-white">
          CALCULATOR
        </div>
      )}
      <div className="bg-neutral-800 px-3 py-2 text-right font-mono text-white">
        <div className="min-h-[1.25rem] break-all text-xs text-neutral-300">{expressionLine}</div>
        <div className="break-all border-t border-neutral-500 pt-1 text-xl tabular-nums" data-testid="calc-display">
          {mainLine}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-px bg-neutral-200 p-px">
        <button onClick={backspace} aria-label="Backspace" className="bg-neutral-50 py-3 text-sm hover:bg-neutral-100">⌫</button>
        <button onClick={clearAll} className="bg-neutral-50 py-3 text-sm font-medium hover:bg-neutral-100">AC</button>
      </div>
      <div className="grid grid-cols-4 gap-px bg-neutral-200 p-px">
        {keys.map((k) => (
          <button
            key={k.label}
            onClick={k.onClick}
            aria-label={ariaLabel(k.label)}
            className={`py-3 text-sm font-medium transition ${
              k.kind === "op" || k.kind === "eq"
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : k.kind === "fn"
                  ? "bg-neutral-50 text-neutral-800 hover:bg-neutral-100"
                  : "bg-sky-50 text-neutral-900 hover:bg-sky-100"
            } ${k.span === 2 ? "col-span-2" : ""}`}
          >
            {display(k.label)}
          </button>
        ))}
      </div>
    </div>
  );
}
