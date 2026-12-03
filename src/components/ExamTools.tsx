"use client";

import { useState } from "react";
import Calculator from "@/components/Calculator";
import FloatingPanel from "@/components/FloatingPanel";

// Calculator and scratchpad for timed sessions, each a draggable floating
// window opened from a button. Panels are hidden with CSS, not unmounted, so
// the calculator history and the scratchpad text survive question changes and
// toggling. The real EPSO numerical test provides a
// calculator; the scratchpad stands in for the rough paper allowed at the centre.

export default function ExamTools({ calculator = true }: { calculator?: boolean }) {
  const [showCalc, setShowCalc] = useState(false);
  const [showPad, setShowPad] = useState(false);
  const [note, setNote] = useState("");

  const btn = (on: boolean) =>
    `rounded border px-3 py-1 text-sm ${on ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 hover:border-neutral-900"}`;

  return (
    <div className="mt-3">
      <div className="flex gap-2">
        {calculator && (
          <button onClick={() => setShowCalc((v) => !v)} aria-pressed={showCalc} className={btn(showCalc)}>
            {showCalc ? "Hide calculator" : "Calculator"}
          </button>
        )}
        <button onClick={() => setShowPad((v) => !v)} aria-pressed={showPad} className={btn(showPad)}>
          {showPad ? "Hide scratchpad" : "Scratchpad"}
        </button>
      </div>
      {calculator && (
        <FloatingPanel title="CALCULATOR" open={showCalc} onClose={() => setShowCalc(false)}>
          <Calculator showHeader={false} floating />
        </FloatingPanel>
      )}
      <FloatingPanel
        title="SCRATCHPAD"
        open={showPad}
        onClose={() => setShowPad(false)}
        width={320}
        offsetFromRight={272}
      >
        <div className="flex justify-end border-b border-neutral-200 px-2 py-1">
          <button onClick={() => setNote("")} className="text-xs text-neutral-500 hover:text-neutral-900">
            Clear
          </button>
        </div>
        <textarea
          aria-label="Scratchpad"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={12}
          spellCheck={false}
          placeholder="Rough work. Not saved or scored."
          className="block w-full resize-y rounded-b-lg p-2 font-mono text-sm outline-none"
        />
      </FloatingPanel>
    </div>
  );
}
