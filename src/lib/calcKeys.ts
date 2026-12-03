// Maps a physical keyboard key to a calculator action, so the on-screen
// calculator can be driven from the keyboard. Pure, so it can be tested.

export type CalcAction =
  | { type: "append"; token: string }
  | { type: "equals" | "backspace" | "clear" | "previous" | "next" };

export function keyToAction(key: string, mods: { ctrl?: boolean; meta?: boolean; alt?: boolean } = {}): CalcAction | null {
  if (mods.ctrl || mods.meta || mods.alt) return null; // leave copy, paste, reload, etc. alone
  if (/^[0-9()+\-^.]$/.test(key)) return { type: "append", token: key };
  if (key === ",") return { type: "append", token: "." }; // Portuguese keyboards use a decimal comma
  if (key === "*" || key === "x" || key === "X") return { type: "append", token: "×" };
  if (key === "/") return { type: "append", token: "÷" };
  if (key === "r" || key === "R") return { type: "append", token: "√" }; // r for root
  if (key === "Enter" || key === "=") return { type: "equals" };
  if (key === "Backspace") return { type: "backspace" };
  if (key === "Escape" || key === "Delete") return { type: "clear" };
  if (key === "ArrowUp") return { type: "previous" };
  if (key === "ArrowDown") return { type: "next" };
  return null;
}
