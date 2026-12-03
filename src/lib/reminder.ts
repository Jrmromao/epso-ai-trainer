// Pure helpers for the "download the essay material" reminder. The user picks
// the test date they booked; the official material is published about two weeks
// before it, so the check window is the 14 days up to the test date. Dates are
// plain yyyy-mm-dd strings in the user's local calendar, so there is no
// time-zone arithmetic to get wrong.

export const LEAD_DAYS = 14;
const DAY_MS = 86_400_000;

export interface ReminderState {
  testDate: string | null; // the booked test date, yyyy-mm-dd
  downloadedOn: string | null; // day the essay material was downloaded
  checked: string[]; // days the user ticked "I checked", yyyy-mm-dd
}

export type Phase = "no-date" | "before" | "open" | "closed" | "done";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(s: unknown): s is string {
  if (typeof s !== "string" || !ISO.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return new Date(d.getTime() + n * DAY_MS).toISOString().slice(0, 10);
}

/** Whole days from a to b (b - a); negative when b is earlier. */
export function diffDays(a: string, b: string): number {
  return Math.round((new Date(`${b}T00:00:00Z`).getTime() - new Date(`${a}T00:00:00Z`).getTime()) / DAY_MS);
}

export function emptyState(): ReminderState {
  return { testDate: null, downloadedOn: null, checked: [] };
}

/** Parse what localStorage returned; anything malformed falls back to an empty state. */
export function parseState(raw: string | null): ReminderState {
  if (!raw) return emptyState();
  try {
    const v = JSON.parse(raw) as Partial<ReminderState>;
    const checked = Array.isArray(v.checked) ? v.checked.filter(isIsoDate) : [];
    return {
      testDate: isIsoDate(v.testDate) ? v.testDate : null,
      downloadedOn: isIsoDate(v.downloadedOn) ? v.downloadedOn : null,
      checked: [...new Set(checked)].sort(),
    };
  } catch {
    return emptyState();
  }
}

/** First and last day of the check window, or null without a test date. */
export function windowOf(s: ReminderState): { start: string; end: string } | null {
  return s.testDate ? { start: addDays(s.testDate, -LEAD_DAYS), end: s.testDate } : null;
}

export function phaseOf(s: ReminderState, today: string): Phase {
  const w = windowOf(s);
  if (!w) return "no-date";
  if (s.downloadedOn) return "done";
  if (diffDays(today, w.start) > 0) return "before";
  if (diffDays(today, w.end) >= 0) return "open";
  return "closed";
}

/** Days until the window opens (0 when open or past). */
export function daysUntilOpen(s: ReminderState, today: string): number {
  const w = windowOf(s);
  return w ? Math.max(0, diffDays(today, w.start)) : 0;
}

/** Days left to download, counting today, until the test date; 0 after it. */
export function daysLeft(s: ReminderState, today: string): number {
  const w = windowOf(s);
  return w ? Math.max(0, diffDays(today, w.end) + 1) : 0;
}

export function checkedInWindow(s: ReminderState): number {
  const w = windowOf(s);
  if (!w) return 0;
  return s.checked.filter((d) => diffDays(w.start, d) >= 0 && diffDays(d, w.end) >= 0).length;
}

export function toggleChecked(s: ReminderState, day: string): ReminderState {
  const has = s.checked.includes(day);
  return { ...s, checked: has ? s.checked.filter((d) => d !== day) : [...s.checked, day].sort() };
}

export function toggleDownloaded(s: ReminderState, today: string): ReminderState {
  return { ...s, downloadedOn: s.downloadedOn ? null : today };
}

/**
 * A daily 09:00 calendar event (floating local time) from the day the window
 * opens (or today, if it has already opened) to the test date, with an alert.
 * Returns null without a test date or when the window is over.
 */
export function buildIcs(s: ReminderState, today: string, now: Date = new Date()): string | null {
  const w = windowOf(s);
  if (!w || diffDays(today, w.end) < 0) return null;
  const first = diffDays(today, w.start) > 0 ? w.start : today;
  const compact = (iso: string) => iso.replace(/-/g, "");
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EPSO AI Trainer//Reminder//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:epso-essay-material-${compact(w.end)}@epso-ai-trainer`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${compact(first)}T090000`,
    `DTEND:${compact(first)}T091500`,
    `RRULE:FREQ=DAILY;UNTIL=${compact(w.end)}T235959`,
    "SUMMARY:Check the EPSO site and download the essay material",
    "DESCRIPTION:About two weeks before your test date, check the EPSO competition page and your candidate account and download the material for the essay (EPSO/AD/430/26).",
    "URL:https://selection.eu-careers.europa.eu/en",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Check the EPSO site and download the essay material",
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
