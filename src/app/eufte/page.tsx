import EufteRunner from "@/components/EufteRunner";

export default function EuftePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <a href="/" className="text-sm text-neutral-500 hover:underline">
        &larr; Back to topics
      </a>
      <h1 className="mt-2 text-2xl font-bold">EUFTE &mdash; Essay on EU Matters</h1>

      <section className="mt-4 rounded-lg border border-sky-300 bg-sky-50 p-4 text-sm text-sky-950">
        <h2 className="text-base font-semibold">Study how the EU writes: read official speeches and reports</h2>
        <p className="mt-1">
          The essay is 40 minutes, marked 0&ndash;10, pass mark 5/10 (notice C/2026/4668). A good way to learn how
          the EU structures a text is to read real speeches and briefings and look at how they are built.
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            <a className="underline" target="_blank" rel="noreferrer" href="https://ec.europa.eu/commission/presscorner/home/en">
              Commission press corner
            </a>{" "}
            &mdash; speeches, statements and press releases.
          </li>
          <li>
            <a className="underline" target="_blank" rel="noreferrer" href="https://ec.europa.eu/commission/presscorner/detail/en/statement_26_2441">
              Example: statement by President von der Leyen after the informal European Council (Nov 2026)
            </a>
          </li>
          <li>
            <a className="underline" target="_blank" rel="noreferrer" href="https://ec.europa.eu/stories/2024-2029-commission/">
              The Commission 2024&ndash;2029: priorities and work programme overview
            </a>
          </li>
          <li>
            <a className="underline" target="_blank" rel="noreferrer" href="https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai">
              The AI Act (official page)
            </a>{" "}
            and{" "}
            <a className="underline" target="_blank" rel="noreferrer" href="https://digital-strategy.ec.europa.eu/en/policies/ai-office">
              the AI Office
            </a>{" "}
            &mdash; useful for an AI-related essay topic.
          </li>
        </ul>
        <p className="mt-3 font-medium">While you read, note for each document:</p>
        <ol className="mt-1 list-decimal space-y-1 pl-5">
          <li>How it opens: the context or the problem it sets out.</li>
          <li>The main position or message, in one sentence.</li>
          <li>The evidence it uses: figures, examples, past decisions.</li>
          <li>The EU instrument or action (regulation, directive, funding, coordination).</li>
          <li>How it closes: next steps or a call to action.</li>
        </ol>
        <p className="mt-2 text-xs text-sky-800">
          This reading method is a study suggestion, not an official marking scheme. Practise the same shape in the
          timed essay below.
        </p>
      </section>

      <EufteRunner />
    </main>
  );
}
