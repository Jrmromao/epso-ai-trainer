// Core domain types for the EPSO AI Trainer.

// Topics the app can train (field MCQ + text-based reasoning).
// Abstract reasoning is intentionally NOT a generatable topic (visual, LLM-unreliable).
export type Topic =
  | "ai-act"
  | "ml-fundamentals"
  | "genai-rag"
  | "mlops"
  | "trustworthy-ai"
  | "policy"
  | "verbal"
  | "verbal-rc"
  | "numerical";

export const TOPIC_LABELS: Record<Topic, string> = {
  "ai-act": "EU AI Act",
  "ml-fundamentals": "ML Fundamentals",
  "genai-rag": "GenAI / RAG",
  mlops: "MLOps",
  "trustworthy-ai": "Trustworthy AI",
  policy: "Policy",
  verbal: "Verbal Reasoning (True/False/Cannot say)",
  "verbal-rc": "Verbal Reasoning (Reading Comprehension)",
  numerical: "Numerical Reasoning",
};

// Field-knowledge + verbal questions: single-best-answer MCQ.
// EPSO numerical reasoning uses FIVE options (A-E). E is "Cannot be determined"
// (pt-PT: "Impossível responder"). Other formats use four (A-D). E is therefore
// OPTIONAL: A-D are always present, E only when the question has a fifth option.
export type ChoiceKey = "A" | "B" | "C" | "D" | "E";

export interface Choices {
  A: string;
  B: string;
  C: string;
  D: string;
  E?: string;
}

// A data table shown above the stem. EPSO numerical questions are typically
// read off a table; this holds it in structured form so it renders as a table
// rather than being crammed into the stem text.
export interface QuestionTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

// Difficulty levels modelled on what distinguishes EPSO question grades:
// easy   — correct answer is clearly the best option; distractors are implausible
//          or contain obvious absolute language.
// medium — correct answer requires careful reading; distractors use real EPSO
//          traps (scope swap, overreach) but are distinguishable with domain
//          knowledge.
// hard   — all options look defensible at first glance; requires precise recall
//          of a specific threshold, article number, date or subtle scope detail
//          to separate the correct answer from the best-looking distractor.
export type Difficulty = "easy" | "medium" | "hard";

// Language codes supported for question generation.
// Field MCQ (AI topics) is always in English (Language 2 in the real exam).
// Verbal and numerical reasoning should be in the candidate's Language 1.
export type QuestionLanguage = "en" | "pt-PT";

export const LANGUAGE_LABELS: Record<QuestionLanguage, string> = {
  en: "English",
  "pt-PT": "Português (PT)",
};

export interface BaseQuestion {
  id: string;
  topic: Topic;
  difficulty: Difficulty;
  language: QuestionLanguage;
  stem: string; // the question / passage prompt
  table?: QuestionTable; // optional data table (numerical reasoning)
  choices: Choices;
  answer: ChoiceKey;
  explanation: string; // why the answer is correct (and pitfalls)
  // Syllabus block 1-15 (see SYLLABUS_BLOCKS in legalGroundTruth.ts). Optional:
  // ML-fundamentals items and reasoning items have no block.
  block?: number;
  // Optional per-option feedback for learn mode: for each option letter, whether
  // it is TRUE (the correct answer) or FALSE, and a one-line reason that quotes/
  // paraphrases the passage. Used mainly by verbal reasoning.
  optionNotes?: Partial<Record<ChoiceKey, { verdict: "true" | "false"; note: string; rank?: number }>>;
}

// Numerical questions MUST carry a worked solution — this is the answer-key
// guardrail (spec AC4): we never trust a bare key, the maths is shown.
// `steps` is an optional ordered breakdown for the untimed learn-mode's
// step-by-step reveal; when absent, learn-mode splits workedSolution instead.
export interface NumericalQuestion extends BaseQuestion {
  topic: "numerical";
  workedSolution: string;
  steps?: string[];
  /**
   * One arithmetic expression that evaluates to the correct option's value
   * (decimal point, + - × ÷ ^ and brackets only). The server evaluates it and
   * discards the question when the result does not match the keyed option.
   */
  answerExpression?: string;
}

export type Question = BaseQuestion | NumericalQuestion;

export function isNumerical(q: Question): q is NumericalQuestion {
  return q.topic === "numerical";
}

// The five exam components of EPSO/AD/430/26. This is the tracking taxonomy —
// broader than Topic, because abstract reasoning and the EUFTE essay are
// tracked/coached but NOT generated in-app.
export type ExamComponent =
  | "field-ai"
  | "verbal"
  | "numerical"
  | "abstract"
  | "essay";

export const COMPONENT_LABELS: Record<ExamComponent, string> = {
  "field-ai": "Field AI (MCQ)",
  verbal: "Verbal Reasoning",
  numerical: "Numerical Reasoning",
  abstract: "Abstract Reasoning",
  essay: "EUFTE Essay",
};

// Map a generatable Topic to its exam component. The 6 AI field topics all roll
// up to "field-ai"; verbal/numerical map 1:1.
export function componentForTopic(topic: Topic): ExamComponent {
  if (topic === "verbal" || topic === "verbal-rc") return "verbal";
  if (topic === "numerical") return "numerical";
  return "field-ai";
}

// One item in a mock run. `chosen` is null when the question was SKIPPED (never
// answered) — distinct from a wrong answer. Skips count as not-correct for the
// score but are EXCLUDED from the weak-area accuracy signal (see useProgress),
// and rendered as a distinct "skipped" state in review.
export interface AnswerRecord {
  questionId: string;
  topic: Topic;
  chosen: ChoiceKey | null;
  correct: ChoiceKey;
  isCorrect: boolean;
  // Optional analytics (fed into the v2 Attempt record when a run is saved).
  difficulty?: Difficulty; // the item's difficulty
  durationMs?: number; // time the candidate spent on this question
  distractorRank?: number; // plausibility rank of the CHOSEN wrong option (0 = most tempting)
  block?: number; // syllabus block 1-15 of the question, when it has one (per-block results)
  assisted?: boolean; // the easy-wording help was opened before answering (kept out of progress stats)
}

// Result set passed to /api/assess for the per-test weak-topic report.
export interface AssessmentResult {
  weakTopics: Topic[];
  summary: string;
  studyNext: string[];
}
