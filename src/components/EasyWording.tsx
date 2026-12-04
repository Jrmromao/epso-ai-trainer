"use client";

import { useEffect, useState } from "react";
import type { Question } from "@/lib/types";
import { easyCacheKey, type EasyWording as Wording } from "@/lib/easyWording";
import { explainerConcepts } from "@/lib/numericalExplain";
import { llmHeaders } from "@/lib/userKey";
import ExplainSimply from "@/components/ExplainSimply";

// Shows ONE numerical question in plain words ("easy wording") beside the exam
// wording. The rewrite comes from /api/simplify, is cached per question in
// localStorage, and falls back to the hand-written concept cards when the AI is
// unavailable or its output fails the server-side checks.

type State = { status: "loading" } | { status: "ready"; wording: Wording } | { status: "fallback"; message: string };

const T = {
  en: {
    loading: "Making the question simple…",
    inWords: "In easy words",
    find: "What you need to find",
    plan: "How to get there",
    fallback: "Could not rewrite this one safely, so here are the ideas behind it.",
    original: "Exam wording",
    note: "Using the easy wording is not counted in your progress stats.",
  },
  "pt-PT": {
    loading: "A tornar a pergunta simples…",
    inWords: "Em palavras simples",
    find: "O que tem de descobrir",
    plan: "Como lá chegar",
    fallback: "Não foi possível reescrever esta pergunta em segurança, por isso aqui ficam as ideias por trás dela.",
    original: "Enunciado do exame",
    note: "Usar o enunciado simples não conta para as suas estatísticas de progresso.",
  },
} as const;

export default function EasyWording({ question }: { question: Question }) {
  const t = T[question.language];
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    const key = easyCacheKey(question);
    try {
      const cached = localStorage.getItem(key);
      if (cached) {
        setState({ status: "ready", wording: JSON.parse(cached) as Wording });
        return;
      }
    } catch {
      /* storage unavailable: just fetch */
    }
    setState({ status: "loading" });
    fetch("/api/simplify", {
      method: "POST",
      headers: llmHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ question }),
    })
      .then(async (res) => {
        const data = (await res.json()) as Wording & { error?: string };
        if (!res.ok || !data.easyStem) throw new Error(data.error ?? "failed");
        const wording: Wording = { easyStem: data.easyStem, whatToFind: data.whatToFind, plan: data.plan };
        try {
          localStorage.setItem(key, JSON.stringify(wording));
        } catch {
          /* cache is best effort */
        }
        if (!cancelled) setState({ status: "ready", wording });
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ status: "fallback", message: e instanceof Error ? e.message : "failed" });
      });
    return () => {
      cancelled = true;
    };
  }, [question]);

  const concepts = explainerConcepts(question);
  const cards = (concepts.length > 0 ? concepts : (["basics"] as const)).slice(0, 3);

  return (
    <div className="mt-3 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm" aria-live="polite">
      {state.status === "loading" && <p className="text-emerald-900">{t.loading}</p>}

      {state.status === "ready" && (
        <>
          <p className="font-semibold text-emerald-900">🧒 {t.inWords}</p>
          <p className="mt-1 whitespace-pre-line text-base text-neutral-900">{state.wording.easyStem}</p>
          <p className="mt-2 text-neutral-800">
            <span className="font-medium">{t.find}: </span>
            {state.wording.whatToFind}
          </p>
          <p className="mt-2 font-medium text-neutral-800">{t.plan}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-neutral-800">
            {state.wording.plan.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </>
      )}

      {state.status === "fallback" && <p className="text-amber-900">{t.fallback}</p>}

      <div className="mt-3 space-y-2">
        {cards.map((c, i) => (
          <ExplainSimply key={c} concept={c} language={question.language} open={i === 0 && state.status === "fallback"} />
        ))}
      </div>
      <p className="mt-2 text-xs text-neutral-500">{t.note}</p>
    </div>
  );
}
