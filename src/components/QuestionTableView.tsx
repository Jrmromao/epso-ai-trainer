import type { QuestionTable } from "@/lib/types";
import { groupHeaders } from "@/lib/tableHeaders";

// Renders a numerical-reasoning data table above the question stem, laid out
// like the real EPSO test screen: a centred table whose title spans the top
// row, a bold header row, light banded rows and a bold first column. Shared by
// the timed runners and the learn mode so the styling never drifts.
export default function QuestionTableView({ table }: { table: QuestionTable }) {
  const cols = table.headers.length;
  const layout = groupHeaders(table.headers);
  // Wide tables shrink their type and padding so they fit without scrolling.
  const dense = cols > 8;
  const cell = `border border-neutral-300 ${dense ? "px-1.5 py-1" : "px-3 py-1.5"} break-words`;
  const head = `${cell} bg-neutral-50 font-bold text-center`;
  return (
    <div className="mt-4">
      <table className={`mx-auto w-full border-collapse ${dense ? "text-xs" : "text-sm"}`}>
        <thead>
          {table.caption && (
            <tr>
              <th colSpan={cols} className={`${cell} bg-neutral-50 text-center text-base font-bold`}>
                {table.caption}
              </th>
            </tr>
          )}
          <tr>
            {layout.top.map((h, i) => (
              <th
                key={i}
                colSpan={h.colSpan}
                rowSpan={h.rowSpan}
                className={i === 0 ? `${head} text-left` : head}
              >
                {h.label}
              </th>
            ))}
          </tr>
          {layout.sub && (
            <tr>
              {layout.sub.map((year, i) => (
                <th key={i} className={head}>
                  {year}
                </th>
              ))}
            </tr>
          )}
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r} className={r % 2 === 0 ? "bg-cyan-50" : "bg-white"}>
              {row.map((value, c) => (
                <td
                  key={c}
                  className={`${cell} tabular-nums ${c === 0 ? "text-left font-bold" : "text-center"}`}
                >
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
