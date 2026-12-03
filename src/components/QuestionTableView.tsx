import type { QuestionTable } from "@/lib/types";

// Renders a numerical-reasoning data table above the question stem, laid out
// like the real EPSO test screen: a centred table whose title spans the top
// row, a bold header row, light banded rows and a bold first column. Shared by
// the timed runners and the learn mode so the styling never drifts.
export default function QuestionTableView({ table }: { table: QuestionTable }) {
  const cols = table.headers.length;
  const cell = "border border-neutral-300 px-3 py-1.5";
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="mx-auto border-collapse text-sm">
        <thead>
          {table.caption && (
            <tr>
              <th colSpan={cols} className={`${cell} bg-neutral-50 text-center text-base font-bold`}>
                {table.caption}
              </th>
            </tr>
          )}
          <tr>
            {table.headers.map((h, i) => (
              <th
                key={i}
                className={`${cell} bg-neutral-50 font-bold ${i === 0 ? "text-left" : "text-center"}`}
              >
                {h}
              </th>
            ))}
          </tr>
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
