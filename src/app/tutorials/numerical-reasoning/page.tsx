import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Numerical Reasoning — Technique Guide | EPSO AI Trainer",
};

// Static teaching content. Operation types mirror src/lib/numericalType.ts so
// learn-mode tags and this guide stay aligned. Worked examples are hand-authored
// teaching arithmetic, not official EPSO items.

interface OpType {
  name: string;
  method: string;
  trap: string;
  example: string;
}

const BEGINNER_ORDER: OpType[] = [
  {
    name: "Share of total",
    method: "One part as a percentage of the whole: part ÷ total × 100.",
    trap: "Wrong denominator — use the full total the stem asks for, not a subtotal or a single cell.",
    example:
      "Solar 24 + Wind 80 + Hydro 56 = 160. Solar share = 24 / 160 = 15%.",
  },
  {
    name: "Percentage change",
    method: "Relative change: (new − old) ÷ old × 100.",
    trap: "Baseline trap — always divide by the OLD value, not the new one.",
    example:
      "Output 138 → 149. Change = (149 − 138) / 138 ≈ 7.97%.",
  },
  {
    name: "Percentage points vs % change",
    method:
      "The gap between two percentages is in percentage POINTS. The relative change of that share is a different number.",
    trap: "20% → 25% is +5 percentage points, but a 25% relative increase (5 / 20).",
    example:
      "Renewables 28% → 42%. Gap = 14 pp. Relative increase = 14 / 28 = 50%.",
  },
  {
    name: "Ratio",
    method: "One quantity relative to another: a ÷ b (often written a:b or as a fraction).",
    trap: "Inverted ratio — keep the order the stem asks (A:B, not B:A).",
    example:
      "GDP A = 20 000, GDP B = 20 000. Ratio A:B = 1/1.",
  },
  {
    name: "Per-capita / per-unit",
    method: "Total ÷ population (or count).",
    trap: "Align units first (millions ÷ thousands) before you divide.",
    example:
      "Output 149 GWh, population 10.11 m. Per-capita ≈ 149 / 10.11 ≈ 14.7 GWh per million.",
  },
  {
    name: "Unit trap",
    method:
      "Column headers often say thousands or millions. Scale the raw figure before you use it as an absolute.",
    trap: "Ignoring 'thousands' / 'millions' puts you off by 1 000 or 1 000 000.",
    example:
      "Table shows 25 (thousands of tonnes) → real value = 25 000 tonnes.",
  },
  {
    name: "Index numbers",
    method:
      "Values rebased to a reference period (base = 100). Compare relative to that base.",
    trap: "Index 120 means +20% vs the base — not 120% growth, and not comparable across different bases.",
    example:
      "Base year index = 100. Later index = 120 → level is 20% above the base.",
  },
  {
    name: "Compound growth",
    method: "Growth applied repeatedly: final = initial × (1 + r)^n.",
    trap: "Do not multiply the rate by n and add once — compounding is multiplicative.",
    example:
      "100 × (1.05)^2 = 100 × 1.1025 = 110.25 (not 100 + 2×5 = 110).",
  },
];

export default function NumericalReasoningTutorial() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <a href="/" className="text-sm text-neutral-500 hover:underline">
        &larr; Back to topics
      </a>
      <h1 className="mt-2 text-3xl font-bold">Numerical Reasoning — From Zero</h1>

      <p className="mt-3 rounded border border-sky-300 bg-sky-50 p-3 text-sm text-sky-900">
        Learn the operation types first, then practise untimed with step-by-step
        solutions. When you are ready, move to timed mocks. Items here are
        practice in the EPSO format &mdash; not official EPSO questions.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <a
          href="/mock/numerical?learn=1&difficulty=easy"
          className="rounded bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
        >
          Easy learn drills &rarr;
        </a>
        <a
          href="/mock/numerical"
          className="rounded border border-neutral-900 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-100"
        >
          Timed numerical mock
        </a>
        <a
          href="/reasoning-exam"
          className="rounded border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
        >
          Full reasoning mock
        </a>
      </div>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">What the test looks like</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-neutral-700">
          <li>
            One Eurostat-style data table; several questions share the same table.
          </li>
          <li>Five options (A&ndash;E). E is usually &ldquo;Cannot be determined&rdquo; / &ldquo;Impossível responder&rdquo;.</li>
          <li>On-screen calculator allowed; about 2 minutes per question (10 Q / 20 min).</li>
          <li>Taken in your Language 1 (for you: often pt-PT).</li>
          <li>
            Pass gate: numerical + abstract combined need <strong>10/20</strong>.
          </li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">The core method</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-neutral-700">
          <li>Read the stem and name the operation before you touch the calculator.</li>
          <li>Find the right cells (year, country, unit) — mark them mentally.</li>
          <li>Compute once; then check whether a classic trap matches a distractor.</li>
          <li>
            If a required base (population, GDP level, growth rate) is missing,
            pick E — do not invent a number.
          </li>
          <li>On easy drills, reveal steps one at a time after you answer.</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Operation types (beginner order)</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Master these in order. Hard EPSO items are usually two of these chained
          together, plus a unit or missing-data trap.
        </p>
        <div className="mt-3 space-y-4">
          {BEGINNER_ORDER.map((op, i) => (
            <div
              key={op.name}
              className="rounded-lg border border-neutral-200 bg-white p-4"
            >
              <h3 className="font-semibold">
                <span className="mr-2 text-neutral-400">{i + 1}.</span>
                {op.name}
              </h3>
              <p className="mt-1 text-sm text-neutral-700">
                <span className="font-medium">Method:</span> {op.method}
              </p>
              <p className="mt-1 text-sm text-amber-900">
                <span className="font-medium">Trap:</span> {op.trap}
              </p>
              <p className="mt-2 rounded bg-neutral-50 p-2 font-mono text-xs text-neutral-800">
                {op.example}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Worked example — percentage points vs %</h2>
        <div className="mt-3 rounded-lg border border-neutral-200 bg-white p-4 text-sm text-neutral-700">
          <p className="font-medium">Table (renewable share of electricity, %)</p>
          <div className="mt-2 overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-300">
                  <th className="py-1 pr-4 font-semibold">Country</th>
                  <th className="py-1 pr-4 font-semibold">2015</th>
                  <th className="py-1 font-semibold">2021</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-neutral-100">
                  <td className="py-1 pr-4">Portugal</td>
                  <td className="py-1 pr-4">28</td>
                  <td className="py-1">42</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3">
            Stem: <em>By what percentage did Portugal&rsquo;s renewable share increase?</em>
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Name the operation: relative % change of a percentage figure.</li>
            <li>Gap = 42 − 28 = 14 percentage points (this is the trap option).</li>
            <li>Relative change = 14 ÷ 28 = 0.50 = <strong>50%</strong>.</li>
            <li>If the stem had asked for percentage points, the answer would be 14.</li>
          </ol>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">How to practise from zero</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-neutral-700">
          <li>Read this guide once.</li>
          <li>
            Open <strong>Easy learn drills</strong> — untimed, step reveal, not scored.
          </li>
          <li>Use the seeded easy bank first; generate fresh easy sets when ready.</li>
          <li>Only then switch off learn mode for a short timed easy/medium mock.</li>
          <li>Keep official EPSO sample tests as your format benchmark.</li>
        </ol>
      </section>

      <section className="mt-8 rounded-lg border border-neutral-300 bg-neutral-50 p-4">
        <h2 className="text-lg font-semibold">Practise now</h2>
        <div className="mt-2 flex flex-wrap gap-3">
          <a
            href="/mock/numerical?learn=1&difficulty=easy"
            className="rounded bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
          >
            Easy learn drills
          </a>
          <a
            href="/mock/numerical"
            className="rounded border border-neutral-900 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-100"
          >
            Timed numerical mock
          </a>
        </div>
        <p className="mt-4 text-sm text-neutral-600">Official EPSO sources:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-700">
          <li>
            <a
              className="underline"
              href="https://eu-careers.europa.eu/en/sample-tests/reasoning-tests"
              target="_blank"
              rel="noreferrer"
            >
              Reasoning sample tests (verbal / numerical / abstract)
            </a>
          </li>
          <li>
            <a
              className="underline"
              href="https://eu-careers.europa.eu/system/files/2023-10/Sample%20mock-tests%20EPSO%20-%20Part%201%20-%20Reasoning.pdf"
              target="_blank"
              rel="noreferrer"
            >
              Reasoning mock — Part 1 (PDF)
            </a>
          </li>
        </ul>
      </section>
    </main>
  );
}
