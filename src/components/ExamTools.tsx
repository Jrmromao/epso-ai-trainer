"use client";

import { useState } from "react";
import Calculator from "@/components/Calculator";
import FloatingPanel from "@/components/FloatingPanel";

// Calculator (a draggable floating window) + scratchpad strip for timed sessions. Panels are hidden with CSS,
// not unmounted, so the calculator history and the scratchpad text survive
// question changes and toggling. The real EPSO numerical test provides a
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
      <div className="mt-2 flex flex-wrap items-start gap-3">
        <div className={`${showPad ? "" : "hidden"} min-w-[16rem] flex-1`}>
          <div className="flex items-center justify-between rounded-t-lg bg-neutral-900 px-3 py-2 text-xs font-semibold tracking-wide text-white">
            <span>SCRATCHPAD</span>
            <button onClick={() => setNote("")} className="font-normal text-neutral-300 hover:text-white">
              Clear
            </button>
          </div>
          <textarea
            aria-label="Scratchpad"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={9}
            spellCheck={false}
            placeholder="Rough work. Not saved or scored."
            className="w-full resize-y rounded-b-lg border border-neutral-300 p-2 font-mono text-sm"
          />
        </div>
      </div>
    </div>
  );
}
