"use client";

import { useEffect, useState } from "react";
import {
  LEAD_DAYS,
  buildIcs,
  checkedInWindow,
  daysLeft,
  daysUntilOpen,
  isIsoDate,
  parseState,
  phaseOf,
  toggleChecked,
  toggleDownloaded,
  toIso,
  windowOf,
  type ReminderState,
} from "@/lib/reminder";

// Reminder to check the EPSO competition page and download the essay material.
// The material is published about two weeks before the test date, so the user
// enters the date they booked and the window is the 14 days up to it. Stored
// only in this browser (localStorage); the calendar download is the reliable alert.

const KEY = "epso-essay-material-reminder-v2";

export default function OfficialDocsReminder() {
  const [state, setState] = useState<ReminderState | null>(null);
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(toIso(new Date()));
    setState(parseState(window.localStorage.getItem(KEY)));
  }, []);

  function save(next: ReminderState) {
    setState(next);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  }

  if (!state || !today) return null;

  const phase = phaseOf(state, today);
  const w = windowOf(state);
  const left = daysLeft(state, today);
  const checkedToday = state.checked.includes(today);

  function downloadIcs() {
    const ics = buildIcs(state!, today);
    if (!ics) return;
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "epso-essay-material-reminder.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  const tone =
    phase === "done"
      ? "border-green-400 bg-green-50 text-green-950"
      : phase === "open"
        ? "border-red-400 bg-red-50 text-red-950"
        : "border-amber-400 bg-amber-50 text-amber-950";

  return (
    <div className={`mt-5 rounded-lg border p-4 text-sm ${tone}`}>
      <p className="font-semibold">Essay material: check the EPSO competition site two weeks before your test date</p>

      <label className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        My test date
        <input
          type="date"
          value={state.testDate ?? ""}
          onChange={(e) => {
            const v = e.target.value;
            save({ ...state, testDate: isIsoDate(v) ? v : null, downloadedOn: null });
          }}
          className="rounded border border-neutral-400 bg-white px-1 py-0.5"
        />
      </label>

      {phase === "no-date" && (
        <p className="mt-2">
          Enter the date you chose. The official material is published about {LEAD_DAYS} days before it, and the
          reminder starts counting from then.
        </p>
      )}
      {phase === "before" && w && (
        <p className="mt-2">
          The window opens in <strong>{daysUntilOpen(state, today)}</strong> day{daysUntilOpen(state, today) === 1 ? "" : "s"} (
          {w.start}). From then, check the site every day until you have downloaded the essay material.
        </p>
      )}
      {phase === "open" && w && (
        <p className="mt-2">
          <strong>The window is open.</strong> Check the EPSO competition page and your candidate account now and
          download the essay material. {left} day{left === 1 ? "" : "s"} left until your test ({w.end}). Checked{" "}
          {checkedInWindow(state)} of {LEAD_DAYS + 1} days.
        </p>
      )}
      {phase === "closed" && (
        <p className="mt-2">
          Your test date has passed. If you did not download the material, check the EPSO site and your account.
        </p>
      )}
      {phase === "done" && <p className="mt-2">Essay material downloaded on {state.downloadedOn}. Nothing more to check.</p>}

      {phase !== "no-date" && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {phase !== "done" && (
            <button
              onClick={() => save(toggleChecked(state, today))}
              aria-pressed={checkedToday}
              className={`rounded px-3 py-1 text-xs font-medium ${checkedToday ? "bg-green-700 text-white" : "bg-neutral-900 text-white"}`}
            >
              {checkedToday ? "Checked today \u2713 (undo)" : "I checked today"}
            </button>
          )}
          <button
            onClick={() => save(toggleDownloaded(state, today))}
            aria-pressed={phase === "done"}
            className="rounded border border-neutral-900 px-3 py-1 text-xs font-medium text-neutral-900 hover:bg-white"
          >
            {phase === "done" ? "Undo: material downloaded" : "I downloaded the essay material"}
          </button>
          {phase !== "done" && phase !== "closed" && (
            <button
              onClick={downloadIcs}
              className="rounded border border-neutral-900 px-3 py-1 text-xs font-medium text-neutral-900 hover:bg-white"
            >
              Add daily reminders to my calendar (.ics)
            </button>
          )}
          <a
            href="https://selection.eu-careers.europa.eu/en"
            target="_blank"
            rel="noreferrer"
            className="rounded border border-neutral-400 px-3 py-1 text-xs font-medium text-neutral-800 hover:bg-white"
          >
            Open EPSO site
          </a>
        </div>
      )}

      <p className="mt-2 text-xs opacity-80">
        The two-week lead time is what you were told, not a date I could find in the notice. Confirm it in your EPSO
        account. This page only reminds you while it is open, so add the calendar file too.
      </p>
    </div>
  );
}
