import { NextResponse } from "next/server";
import type { Difficulty, QuestionLanguage, Topic } from "@/lib/types";
import { chatJson, getLlmConfig, providerFromRequest } from "@/lib/llm";
import type { LlmProvider } from "@/lib/userKey";
import { buildGenerationPrompt, parseQuestions, balanceQuestionPositions } from "@/lib/questionSchema";
import { generateVerifiedNumerical } from "@/lib/generateVerified";
import { hardenQuestions } from "@/lib/hardenQuestions";
import { SEED_QUESTIONS } from "@/data/questions";
import { hasValidSession } from "@/lib/auth";
import { tryConsumeLlmCall } from "@/lib/rateLimit";
import { BYOK_HEADER } from "@/lib/userKey";

// Full reasoning-exam generator: the LLM-backed sections only (verbal +
// numerical). Abstract is generated locally on the client (no LLM). Mirrors
// EPSO Part 1: 20 verbal + 10 numerical here, 10 abstract on the client.

const VERBAL_COUNT = 20; // official notice: verbal = 20 questions / 35 min
const NUMERICAL_COUNT = 10; // numerical = 10 questions / 20 min

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function seedFallback(topic: Topic, count: number, language: QuestionLanguage, difficulty: Difficulty) {
  const pool = SEED_QUESTIONS.filter((q) => q.topic === topic);
  const byLang = pool.filter((q) => q.language === language);
  const base = byLang.length > 0 ? byLang : pool;
  // repeat-pad if the seed bank is smaller than requested
  const out = [];
  for (let i = 0; i < count; i++) out.push(base[i % base.length]);
  return out;
}

// Generate one topic's section in batches of up to 10 (the generator caps at 10).
async function generateSection(
  topic: Topic,
  count: number,
  difficulty: Difficulty,
  language: QuestionLanguage,
  byokKey: string,
  provider: LlmProvider | undefined,
  harden: boolean,
) {
  // The generator caps at 10 per call, so request in batches of up to 10.
  const batchSizes: number[] = [];
  let remaining = count;
  while (remaining > 0) { batchSizes.push(Math.min(10, remaining)); remaining -= 10; }

  const batches = await Promise.all(
    batchSizes.map((n) => generateBatch(topic, n, difficulty, language, byokKey, provider, harden)),
  );
  let questions = batches.flat();
  if (questions.length < count) {
    questions = [...questions, ...seedFallback(topic, count - questions.length, language, difficulty)];
  }
  return questions.slice(0, count);
}

async function generateBatch(
  topic: Topic,
  count: number,
  difficulty: Difficulty,
  language: QuestionLanguage,
  byokKey: string,
  provider: LlmProvider | undefined,
  harden: boolean,
) {
  const byok = byokKey.length > 0;
  if (!byok && !tryConsumeLlmCall()) {
    return seedFallback(topic, count, language, difficulty);
  }
  try {
    let questions;
    if (topic === "numerical") {
      // Exact-arithmetic guard + one regeneration of rejected items; seeds pad the rest.
      const verified = await generateVerifiedNumerical({
        count,
        difficulty,
        language,
        config: getLlmConfig(byokKey || undefined, provider),
        canRetry: () => byok || tryConsumeLlmCall(),
      });
      questions = balanceQuestionPositions(verified.questions, null);
    } else {
      const { system, user } = buildGenerationPrompt(topic, count, undefined, difficulty, language);
      const raw = await chatJson(
        [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        getLlmConfig(byokKey || undefined, provider),
      );
      questions = parseQuestions(raw, topic, difficulty, language);
    }
    if (questions.length === 0) return seedFallback(topic, count, language, difficulty);
    if (harden && (byok || tryConsumeLlmCall())) {
      questions = await hardenQuestions(questions, topic, getLlmConfig(byokKey || undefined, provider));
    }
    if (questions.length < count) {
      const pad = seedFallback(topic, count - questions.length, language, difficulty);
      questions = [...questions, ...pad];
    }
    return questions.slice(0, count);
  } catch {
    return seedFallback(topic, count, language, difficulty);
  }
}

export async function POST(req: Request) {
  const byokKey = req.headers.get(BYOK_HEADER)?.trim() || "";
  const provider = providerFromRequest(req);
  const byok = byokKey.length > 0;

  if (!byok && !(await hasValidSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: { difficulty?: string; language?: string; harden?: boolean; includeTrueFalse?: boolean };
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const difficulty: Difficulty =
    body.difficulty === "easy" || body.difficulty === "medium" || body.difficulty === "hard"
      ? body.difficulty
      : "medium";
  const language: QuestionLanguage = body.language === "pt-PT" ? "pt-PT" : "en";
  const harden = body.harden !== false;
  // Default (and anything but an explicit false) keeps the live True/False/
  // Cannot say format; false switches the verbal section to four-option RC.
  const verbalTopic: Topic = body.includeTrueFalse === false ? "verbal-rc" : "verbal";

  // Live EPSO verbal is one passage, one statement, True / False / Cannot say.
  // The caller can swap it for the four-option reading-comprehension format.
  const [verbal, numerical] = await Promise.all([
    generateSection(verbalTopic, VERBAL_COUNT, difficulty, language, byokKey, provider, harden),
    generateSection("numerical", NUMERICAL_COUNT, difficulty, language, byokKey, provider, harden),
  ]);

  return NextResponse.json({
    verbal: shuffle(verbal),
    numerical: shuffle(numerical),
    difficulty,
    language,
  });
}
