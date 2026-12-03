import Link from "next/link";
import { TOPIC_LABELS, type Topic } from "@/lib/types";
import { SEED_QUESTIONS } from "@/data/questions";
import StudyExternallyPanel from "@/components/StudyExternallyPanel";
import AccessGate from "@/components/AccessGate";
import ByokPanel from "@/components/ByokPanel";
import StudyDashboard from "@/components/StudyDashboard";
import WeeklyPlan from "@/components/WeeklyPlan";
import ProgressTools from "@/components/ProgressTools";
import CompetitionStatus from "@/components/CompetitionStatus";
import OfficialDocsReminder from "@/components/OfficialDocsReminder";

const FIELD_TOPICS: Topic[] = [
  "ai-act",
  "ml-fundamentals",
  "genai-rag",
  "mlops",
  "trustworthy-ai",
  "policy",
];

const REASONING_TOPICS: Topic[] = ["verbal", "verbal-rc", "numerical"];

function countFor(topic: Topic): number {
  return SEED_QUESTIONS.filter((q) => q.topic === topic).length;
}

function TopicCard({ topic, withStudy }: { topic: Topic; withStudy?: boolean }) {
  const n = countFor(topic);
  return (
    <div className="rounded-lg border border-neutral-300 bg-white p-4 transition hover:border-neutral-900 hover:shadow-sm">
      <div className="font-semibold">{TOPIC_LABELS[topic]}</div>
      <div className="mt-1 text-sm text-neutral-500">{n} question{n === 1 ? "" : "s"} seeded</div>
      <div className="mt-3 flex flex-wrap gap-2">
        {withStudy && (
          <Link
            href={`/study/${topic}`}
            className="rounded border border-neutral-900 px-3 py-1 text-xs font-medium text-neutral-900 hover:bg-neutral-100"
          >
            Study
          </Link>
        )}
        {topic === "numerical" && (
          <>
            <Link
              href="/tutorials/numerical-reasoning"
              className="rounded border border-neutral-900 px-3 py-1 text-xs font-medium text-neutral-900 hover:bg-neutral-100"
            >
              From zero
            </Link>
            <Link
              href="/mock/numerical?learn=1&difficulty=easy"
              className="rounded border border-sky-700 px-3 py-1 text-xs font-medium text-sky-900 hover:bg-sky-50"
            >
              Easy learn
            </Link>
          </>
        )}
        <Link
          href={`/mock/${topic}`}
          className="rounded bg-neutral-900 px-3 py-1 text-xs font-medium text-white"
        >
          Timed mock
        </Link>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">EPSO AI Trainer</h1>
      <p className="mt-2 text-neutral-600">
        EPSO/AD/430/26 (AD 8 &mdash; Artificial Intelligence). Pick a topic to
        run a timed mock.
      </p>

      <a
        href="/exam"
        className="mt-5 inline-block rounded-lg bg-neutral-900 px-5 py-3 text-white hover:bg-neutral-800"
      >
        Start full 30-question field exam &rarr;
      </a>
      <p className="mt-1 text-xs text-neutral-500">
        Field AI MCQ · 40 min · pass 15/30 · live-generated (unlock below first)
      </p>

      <a
        href="/reasoning-exam"
        className="mt-3 inline-block rounded-lg border border-neutral-900 px-5 py-3 font-medium text-neutral-900 hover:bg-neutral-100"
      >
        Start reasoning mock (verbal · numerical · abstract) &rarr;
      </a>
      <p className="mt-1 text-xs text-neutral-500">
        EPSO Part 1 · 20 verbal + 10 numerical + 10 abstract · official timing · difficulty selectable
      </p>

      <CompetitionStatus />

      <OfficialDocsReminder />

      <div className="mt-5 rounded-lg border border-neutral-300 bg-white p-4 text-sm">
        <p className="font-semibold">Key dates &amp; pass marks (EPSO/AD/430/26)</p>
        <ul className="mt-2 space-y-1 text-neutral-700">
          <li>
            <span className="font-medium">Application deadline:</span> 13 Oct
            2026 <span className="text-neutral-500">(confirmed — closed)</span>
          </li>
          <li>
            <span className="font-medium">Supporting documents:</span> 14 Jan
            2027 <span className="text-neutral-500">(confirmed)</span>
          </li>
          <li>
            <span className="font-medium">Testing period:</span>{" "}
            <span className="text-amber-700">
              Early Jan 2027 (EPSO indicative: 1/2027). Exact slot arrives via
              your EPSO candidate account — check at least every 3 days;
              remotely proctored, booked in a limited window once invited.
            </span>
          </li>
        </ul>
        <p className="mt-3 font-medium">Pass marks</p>
        <ul className="mt-1 space-y-1 text-neutral-700">
          <li>Verbal reasoning: 10/20</li>
          <li>Numerical + abstract (combined): 10/20</li>
          <li>
            Field AI MCQ: 15/30 floor, then rank among ~3&nbsp;661 for 240 places
          </li>
          <li>EUFTE essay: 5/10</li>
        </ul>
        <p className="mt-2 text-xs text-neutral-500">
          Dates from the official notice (C/2026/4668) and the EPSO AI competition
          page. Your candidate account is authoritative for the booked test slot.
        </p>
      </div>

      <div className="mt-5 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900">
        <p className="font-semibold">How to use this app (read once)</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            This trains your <strong>AI knowledge and speed</strong> for the
            field MCQ. It is <strong>not</strong> a question bank &mdash;
            questions are AI-generated, not real EPSO items. Do not walk into the
            test hoping to recognise a question you saw here.
          </li>
          <li>
            <strong>Verify facts against primary sources</strong> (the AI Act
            text, the competition notice). AI-generated answers can be subtly
            wrong, especially on AI Act specifics.
          </li>
          <li>
            The reasoning mock follows the notice: verbal is True / False /
            Cannot say (20 in 35 min), numerical is a data table (10 in 20 min),
            abstract is a five-figure series (10 in 10 min). The essay runner is
            a 40-minute dossier graded on the five EPSO anchors. These are
            practice items in the exam format, not official questions. Still sit
            the official EPSO sample tests.
          </li>
          <li>
            The field MCQ is a <strong>ranking</strong> test (~3&nbsp;661
            applicants for 240 places; a large share Italian). Clear the
            reasoning gates, then aim well above 15/30.
          </li>
        </ul>
      </div>

      <StudyDashboard />
      <WeeklyPlan />

      <h2 className="mt-8 text-lg font-semibold">Test history &amp; review</h2>
      <p className="mt-1 text-sm text-neutral-500">
        Every completed mock and exam is saved. Review your wrong answers, the
        correct answer, and the explanation — no note-taking during the test.
      </p>
      <Link
        href="/history"
        className="mt-2 inline-block rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium transition hover:border-neutral-900"
      >
        View test history &rarr;
      </Link>

      <ProgressTools />

      <h2 className="mt-8 text-lg font-semibold">Field knowledge (the ranking test)</h2>
      <p className="mt-1 text-sm text-neutral-500">
        Study the concepts first, then take a timed mock. This is the test that
        decides your reserve-list rank.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {FIELD_TOPICS.map((t) => (
          <TopicCard key={t} topic={t} withStudy />
        ))}
      </div>

      <h2 className="mt-8 text-lg font-semibold">Reasoning (the gate)</h2>
      <Link
        href="/tutorials/numerical-reasoning"
        className="mt-3 flex flex-col gap-1 rounded-lg border border-sky-300 bg-sky-50 p-4 transition hover:border-sky-600 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <div className="font-semibold text-sky-950">Numerical from zero</div>
          <div className="mt-1 text-sm text-sky-800">
            Technique guide → easy untimed learn drills → timed mocks
          </div>
        </div>
        <span className="text-sm font-medium text-sky-900">Start here &rarr;</span>
      </Link>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {REASONING_TOPICS.map((t) => (
          <TopicCard key={t} topic={t} />
        ))}
        <Link
          href="/abstract"
          className="block rounded-lg border border-neutral-300 bg-white p-4 transition hover:border-neutral-900 hover:shadow-sm"
        >
          <div className="font-semibold">Abstract Reasoning</div>
          <div className="mt-1 text-sm text-neutral-500">
            Pattern sequences · generated locally (no AI)
          </div>
        </Link>
        <Link
          href="/eufte"
          className="block rounded-lg border border-neutral-300 bg-white p-4 transition hover:border-neutral-900 hover:shadow-sm"
        >
          <div className="font-semibold">EUFTE Essay</div>
          <div className="mt-1 text-sm text-neutral-500">
            40-min timed essay · AI-graded on the 5 EPSO anchors
          </div>
        </Link>
      </div>

      <AccessGate />
      <ByokPanel />

      <StudyExternallyPanel />
    </main>
  );
}
