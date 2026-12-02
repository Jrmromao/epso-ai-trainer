"use client";

import { useEffect, useState } from "react";

// Official EPSO AI field page (selection.eu-careers.europa.eu): 3661 applicants;
// notice C/2026/4668: 240 reserve-list places. Testing period listed as "1/2027
// (indicative)". Nationality breakdown was published as a graph (19/10/2026);
// Italian applicants are a large share of the field — exact % not transcribed here.

const APPLICANTS = 3661;
const PLACES = 240;

/** Start of the indicative testing window (early January 2027). Not a booked slot. */
const INDICATIVE_TEST_START = new Date("2027-01-05T09:00:00+01:00");
/** Confirmed supporting-documents deadline (Brussels midday). */
const DOCUMENTS_DEADLINE = new Date("2027-01-14T12:00:00+01:00");

function daysUntil(target: Date, now: Date): number {
  const ms = target.getTime() - now.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

function formatCountdown(days: number): string {
  if (days > 1) return `${days} days`;
  if (days === 1) return "1 day";
  if (days === 0) return "today";
  if (days === -1) return "1 day ago";
  return `${Math.abs(days)} days ago`;
}

export default function CompetitionStatus() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const ratio = (APPLICANTS / PLACES).toFixed(1);
  const testDays = now ? daysUntil(INDICATIVE_TEST_START, now) : null;
  const docsDays = now ? daysUntil(DOCUMENTS_DEADLINE, now) : null;

  return (
    <div className="mt-5 space-y-4">
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <p className="font-semibold">Competition pressure (AI field)</p>
        <p className="mt-2 text-amber-900">
          <span className="font-medium tabular-nums">
            {APPLICANTS.toLocaleString("en-GB")} applicants
          </span>{" "}
          for{" "}
          <span className="font-medium tabular-nums">{PLACES} reserve-list places</span>
          {" "}
          (~{ratio}:1). A large share of applicants are Italian. The field MCQ is a
          ranking cut among those who clear the reasoning gates &mdash; pass marks
          alone are not enough.
        </p>
        <p className="mt-2 text-xs text-amber-800">
          Applicant count from the official EPSO AI competition page (updated after
          applications closed). Places from notice C/2026/4668. Nationality mix from
          EPSO&rsquo;s published application breakdown.
        </p>
      </div>

      <div className="rounded-lg border border-neutral-300 bg-white p-4 text-sm">
        <p className="font-semibold">Countdown</p>
        <ul className="mt-2 space-y-2 text-neutral-700">
          <li className="flex flex-wrap items-baseline justify-between gap-2">
            <span>
              <span className="font-medium">Indicative testing window</span>
              <span className="text-neutral-500"> — early Jan 2027</span>
            </span>
            <span
              className={`font-semibold tabular-nums ${
                testDays !== null && testDays <= 30 ? "text-amber-700" : "text-neutral-900"
              }`}
            >
              {testDays === null ? "…" : formatCountdown(testDays)}
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-2">
            <span>
              <span className="font-medium">Supporting documents</span>
              <span className="text-neutral-500"> — 14 Jan 2027</span>
            </span>
            <span
              className={`font-semibold tabular-nums ${
                docsDays !== null && docsDays <= 30 ? "text-amber-700" : "text-neutral-900"
              }`}
            >
              {docsDays === null ? "…" : formatCountdown(docsDays)}
            </span>
          </li>
        </ul>
        <p className="mt-3 text-xs text-amber-800">
          EPSO lists the testing period as <strong>1/2027 (indicative)</strong> —
          not a confirmed booking. Your real slot arrives in the EPSO candidate
          account; check it at least every 3 days. Update this target once you have
          an invitation window.
        </p>
      </div>
    </div>
  );
}
