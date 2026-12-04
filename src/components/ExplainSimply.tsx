import type { QuestionLanguage } from "@/lib/types";
import { EXPLAINERS, type ConceptId } from "@/data/numericalExplainers";

// "Explain it like I'm 12" card. Pure markup (no hooks, native <details>), so it
// renders in the client learn mode and in the server-rendered tutorial page.

const UI: Record<QuestionLanguage, Record<string, string>> = {
  en: { story: "Picture it", steps: "How to do it", example: "Tiny example", answer: "Answer", trap: "The trap", check: "Quick check" },
  "pt-PT": { story: "Imagine", steps: "Como fazer", example: "Exemplo pequeno", answer: "Resposta", trap: "A armadilha", check: "Verificação rápida" },
};

export default function ExplainSimply({
  concept,
  language,
  open = false,
}: {
  concept: ConceptId;
  language: QuestionLanguage;
  open?: boolean;
}) {
  const e = EXPLAINERS[concept][language];
  const ui = UI[language];
  return (
    <details open={open} className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-sm">
      <summary className="cursor-pointer font-semibold text-emerald-900">{e.title}</summary>
      <p className="mt-2 text-neutral-800">
        <span className="font-medium">{ui.story}: </span>
        {e.story}
      </p>
      <p className="mt-2 font-medium text-neutral-800">{ui.steps}</p>
      <ol className="mt-1 list-decimal space-y-1 pl-5 text-neutral-800">
        {e.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <div className="mt-2 rounded bg-white p-2 text-neutral-800">
        <p className="font-medium">{ui.example}</p>
        <p className="mt-1">{e.example.setup}</p>
        <p className="mt-1 font-mono text-xs">{e.example.working}</p>
        <p className="mt-1">
          <span className="font-medium">{ui.answer}: </span>
          {e.example.answer}
        </p>
      </div>
      <p className="mt-2 text-amber-900">
        <span className="font-medium">⚠ {ui.trap}: </span>
        {e.trap}
      </p>
      <p className="mt-1 text-neutral-700">
        <span className="font-medium">✔ {ui.check}: </span>
        {e.check}
      </p>
    </details>
  );
}
