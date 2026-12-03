// Verifies the two-level header grouping that keeps wide tables on screen.
// Run: npx tsx scripts/verify-table-headers.mjs
import { groupHeaders } from "../src/lib/tableHeaders.ts";
import { SEED_QUESTIONS } from "../src/data/questions.ts";

let fail = 0;
const check = (n, c, extra = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${extra ? " — " + extra : ""}`); if (!c) fail++; };
const width = (l) => l.top.reduce((n, c) => n + c.colSpan, 0);

const wide = ["País", "População (milhões) 2019", "População (milhões) 2020", "PIB per capita (€) 2019", "PIB per capita (€) 2020", "Rádios (milhares) 2019", "Rádios (milhares) 2020"];
const g = groupHeaders(wide);
check("groups year pairs under one label", g.top.map((c) => c.label).join("|") === "País|População (milhões)|PIB per capita (€)|Rádios (milhares)");
check("years sit in the second row", g.sub && g.sub.join(",") === "2019,2020,2019,2020,2019,2020");
check("column count preserved", width(g) === wide.length, `${width(g)} of ${wide.length}`);
check("ungrouped label column spans both rows", g.top[0].rowSpan === 2);

const years = ["País", "2017", "2018", "2019", "2020", "2021"];
const y = groupHeaders(years);
check("plain year headers stay a single row", y.sub === null && y.top.length === 6);

const ano = groupHeaders(["Dados económicos", "Ano 1", "Ano 2", "Ano 3"]);
check("'Ano N' headers are not grouped", ano.sub === null);

const mixed = groupHeaders(["País", "I&D 2015", "I&D 2020", "Taxa de urbanização 2020 (%)"]);
check("single-year header stays alone (span 2 rows)", mixed.top[mixed.top.length - 1].rowSpan === 2 && width(mixed) === 4);

const unitAfterYear = groupHeaders(["País", "Despesa total em I&D 2015 (milhões de euros)", "Despesa total em I&D 2020 (milhões de euros)"]);
check("unit after the year still groups", unitAfterYear.top[1].label === "Despesa total em I&D (milhões de euros)" && unitAfterYear.top[1].colSpan === 2);

let bad = 0, tables = 0;
for (const q of SEED_QUESTIONS.filter((x) => x.table)) {
  tables++;
  const l = groupHeaders(q.table.headers);
  const w = l.sub ? l.sub.length + l.top.filter((c) => c.rowSpan === 2).length : l.top.length;
  if (width(l) !== q.table.headers.length || w !== q.table.headers.length) { bad++; console.log("  inconsistent:", q.id); }
}
check(`all ${tables} saved tables keep their column count`, bad === 0);
process.exit(fail ? 1 : 0);
