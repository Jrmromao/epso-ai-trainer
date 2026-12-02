import { redirect } from "next/navigation";
import { TOPIC_LABELS, type Difficulty, type Topic } from "@/lib/types";
import { SEED_QUESTIONS } from "@/data/questions";
import MockSession from "@/components/MockSession";

const VALID_TOPICS = new Set<Topic>([
  "ai-act",
  "ml-fundamentals",
  "genai-rag",
  "mlops",
  "trustworthy-ai",
  "policy",
  "verbal",
  "verbal-rc",
  "numerical",
]);

const VALID_DIFFICULTY = new Set<Difficulty>(["easy", "medium", "hard"]);

export default async function MockPage({
  params,
  searchParams,
}: {
  params: Promise<{ topic: string }>;
  searchParams: Promise<{ learn?: string; difficulty?: string }>;
}) {
  const { topic } = await params;
  const sp = await searchParams;

  if (!VALID_TOPICS.has(topic as Topic)) {
    redirect("/");
  }

  const t = topic as Topic;
  const initialLearn = t === "numerical" && sp.learn === "1";
  const initialDifficulty: Difficulty =
    sp.difficulty && VALID_DIFFICULTY.has(sp.difficulty as Difficulty)
      ? (sp.difficulty as Difficulty)
      : "medium";

  let questions = SEED_QUESTIONS.filter((q) => q.topic === t);
  // Beginner deep-link: prefer easy seeds when difficulty=easy (fall back to all).
  if (t === "numerical" && initialDifficulty === "easy") {
    const easyOnly = questions.filter((q) => q.difficulty === "easy");
    if (easyOnly.length > 0) questions = easyOnly;
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <a href="/" className="text-sm text-neutral-500 hover:underline">
        &larr; Back to topics
      </a>
      <h1 className="mt-2 text-2xl font-bold">{TOPIC_LABELS[t]} &mdash; Mock</h1>
      {initialLearn && (
        <p className="mt-1 text-sm text-sky-800">
          Learn mode · easy bank — untimed step-by-step practice.{" "}
          <a href="/tutorials/numerical-reasoning" className="underline">
            Technique guide
          </a>
        </p>
      )}
      <MockSession
        topic={t}
        seeded={questions}
        initialLearn={initialLearn}
        initialDifficulty={initialDifficulty}
      />
    </main>
  );
}
