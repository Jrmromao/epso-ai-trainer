// Verifies the reminder window logic and the calendar file.
// Run: npx tsx scripts/verify-reminder.mjs
import { addDays, buildIcs, checkedInWindow, daysLeft, daysUntilOpen, diffDays, emptyState, isIsoDate, parseState, phaseOf, toggleChecked, toggleDownloaded, windowOf } from "../src/lib/reminder.ts";

let fail = 0;
const check = (n, c, extra = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${extra ? " — " + extra : ""}`); if (!c) fail++; };


const base = { ...emptyState(), testDate: "2027-01-12" };
const win = windowOf(base);
check("window opens 14 days before the test date", win.start === "2026-12-29" && win.end === "2027-01-12", `${win.start} to ${win.end}`);
check("no test date means no window", windowOf(emptyState()) === null && phaseOf(emptyState(), "2026-12-03") === "no-date");
check("before the window opens", phaseOf(base, "2026-12-03") === "before" && daysUntilOpen(base, "2026-12-03") === 26);
check("window open on its first day", phaseOf(base, "2026-12-29") === "open" && daysLeft(base, "2026-12-29") === 15);
check("window open on the test date itself", phaseOf(base, "2027-01-12") === "open" && daysLeft(base, "2027-01-12") === 1);
check("closed the day after the test date", phaseOf(base, "2027-01-13") === "closed" && daysLeft(base, "2027-01-13") === 0);
check("downloading the material marks it done", phaseOf(toggleDownloaded(base, "2026-12-30"), "2026-12-30") === "done");
check("undoing the download reopens the window", phaseOf(toggleDownloaded(toggleDownloaded(base, "2026-12-30"), "2026-12-30"), "2026-12-30") === "open");
check("window crosses a year boundary", addDays("2026-12-30", 3) === "2027-01-02");
check("diffDays across a DST change is whole days", diffDays("2027-03-27", "2027-03-29") === 2);
check("rejects an impossible date", !isIsoDate("2026-02-30") && !isIsoDate("hello") && isIsoDate("2026-12-03"));

const t1 = toggleChecked(base, "2026-12-30");
check("ticking a day in the window counts it", checkedInWindow(t1) === 1);
check("ticking again undoes it", checkedInWindow(toggleChecked(t1, "2026-12-30")) === 0);
check("a day outside the window is not counted", checkedInWindow(toggleChecked(base, "2026-11-01")) === 0);

check("null storage gives an empty state", parseState(null).testDate === null);
check("corrupt storage gives an empty state", parseState("{not json").testDate === null);
const kept = parseState(JSON.stringify({ testDate: "2027-01-12", downloadedOn: "x", checked: ["2026-12-30", "bad", "2026-12-30"] }));
check("valid fields kept; bad ones dropped", kept.testDate === "2027-01-12" && kept.downloadedOn === null && kept.checked.length === 1);

const now = new Date("2026-12-03T08:00:00Z");
const ics = buildIcs(base, "2026-12-03", now);
check("ics starts when the window opens and recurs daily to the test date", ics.includes("DTSTART:20261229T090000") && ics.includes("RRULE:FREQ=DAILY;UNTIL=20270112T235959"));
check("ics starts today when the window is already open", buildIcs(base, "2027-01-05", now).includes("DTSTART:20270105T090000"));
check("ics has an alert and CRLF line endings", ics.includes("BEGIN:VALARM") && ics.endsWith("END:VCALENDAR\r\n"));
check("no ics without a date or after the test date", buildIcs(emptyState(), "2026-12-03", now) === null && buildIcs(base, "2027-01-13", now) === null);
process.exit(fail ? 1 : 0);
