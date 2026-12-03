// Turns the flat header row the generator produces ("População (milhões) 2019",
// "População (milhões) 2020", ...) into the two-level header the real EPSO
// tables use: a group label spanning its years, with the years underneath.
// Narrow headers are what keep a 10-13 column table on screen without a
// horizontal scrollbar.

export type HeaderCell = { label: string; colSpan: number; rowSpan: number };
export type HeaderLayout = { top: HeaderCell[]; sub: string[] | null };

// "Label 2019", "Label (2019)" and "Label 2019 (unit)" all group under "Label" / "Label (unit)".
const YEAR_SUFFIX = /^(.*?)[\s\u00a0]*[([]?(\b\d{4})[)\]]?(?:[\s\u00a0]*(\([^)]*\)))?$/;

export function groupHeaders(headers: string[]): HeaderLayout {
  const parsed = headers.map((h, i) => {
    if (i === 0) return null; // the label column never groups
    const m = YEAR_SUFFIX.exec(h.trim());
    return m && m[1].trim() ? { prefix: `${m[1].trim()} ${m[3] ?? ""}`.trim(), year: m[2] } : null;
  });

  // Group runs of consecutive headers that share a prefix.
  const top: HeaderCell[] = [];
  const sub: string[] = [];
  let anyGroup = false;
  for (let i = 0; i < headers.length; ) {
    const p = parsed[i];
    if (p) {
      let j = i;
      while (j + 1 < headers.length && parsed[j + 1]?.prefix === p.prefix) j++;
      const span = j - i + 1;
      if (span >= 2) {
        anyGroup = true;
        top.push({ label: p.prefix, colSpan: span, rowSpan: 1 });
        for (let k = i; k <= j; k++) sub.push(parsed[k]!.year);
        i = j + 1;
        continue;
      }
    }
    top.push({ label: headers[i], colSpan: 1, rowSpan: 2 });
    i++;
  }
  if (!anyGroup) return { top: headers.map((label) => ({ label, colSpan: 1, rowSpan: 1 })), sub: null };
  return { top, sub };
}
