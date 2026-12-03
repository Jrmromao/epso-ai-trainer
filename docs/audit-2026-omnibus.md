# Audit: EPSO/AD/430/26 field content vs Regulation (EU) 2026/1744

Date: 3 December 2026. Scope: prompts, seed bank, study content, categories, scoring UI.
There is no Prisma schema or database in this repo; "schema" here means `Topic` in `src/lib/types.ts`.

## Source check of the specification

Verified against the Omnibus text (EUR-Lex ELI `reg/2026/1744`, adopted 8 Jul 2026, OJ 24 Jul 2026, in force 27 Jul 2026), White & Case alert of 4 Aug 2026, and Commission pages:

| Spec claim | Status |
|---|---|
| Art. 4 now "take measures to support" | Verified |
| New Art. 4a replaces deleted Art. 10(5) | Verified (Art. 10(5) is deleted; 4a also reaches deployers and other systems) |
| Art. 113: 2 Dec 2027 (Annex III), 2 Aug 2028 (Annex I) | Verified |
| Arts. 75a-75d, AI Office, Art. 75(1) operators | Verified |
| Art. 50 guidelines C(2026) 5054 | Verified (20 Jul 2026) |
| Directive 2024/2853 applies from 9 Dec 2026; AILD withdrawn | Verified |
| Art. 5(1)(ba),(bb) new prohibitions from 2 Dec 2026 | Verified; not in the spec, now added |
| C(2025) 5052, C(2025) 5053, C(2025) 7719 | NOT verified. The Commission pages show the Art. 6 high-risk guidelines still as a draft, and the GPAI guidelines were adopted 18 Jul 2025 under a number I could not confirm. Prompts now forbid citing C(...) numbers as facts. |
| 30 Q / 40 min / pass 15 | Matches `src/app/api/exam/route.ts:131-132`, `src/lib/timing.ts`. Not independently verified against the notice. |

## 1. Scorecard (before -> after)

| Area | Before | After | Evidence |
|---|---|---|---|
| Prompts | OUTDATED | PASS | Before: `questionSchema.ts` TOPIC_FOCUS (l.811-) had no 2026 facts, said "7 Trustworthy-AI principles", "phased timeline"; the model's training data predates the Omnibus. After: `legalGroundTruth.ts` injected at `questionSchema.ts:1080` and into the critique pass (`:1499`). |
| Seed questions | PARTIAL | PARTIAL | 31 field items before: key was the longest option in 74% (spec max 40%), answer letters A 11 / B 17 / C 3 / D 0, AI Act had 5 recall items with no actor/duty/number. 10 items added (key longest in 2/10, letters 2/2/3/3). The 31 legacy items are unchanged. |
| Study content | OUTDATED | PASS | `studyContent.ts`: old Art. 4 wording, "~August 2026/2027" high-risk dates, "(proposed) AI Liability Directive", Board described as "coordination", FOSS exemption without Art. 5/50 caveat. Fixed; new sections for Omnibus, 2018/1725, HLEG 3/4/7, OWASP/NIST/ENISA, audit artefacts, Data Act/DGA, 2025 policy documents. |
| Schema / categories | PARTIAL | PARTIAL | `Topic` has 6 field topics, not 15 blocks. Blocks are now mapped to topics in `TOPIC_BLOCKS`, but items carry no `block` field, so coverage cannot be measured per block. |
| Scoring / feedback UI | PASS | PASS | Pass mark 15 and 40 min are correct. Per-topic analytics use topic, not block. |

## 2. Superseded law found (all fixed unless noted)

| Location | Problem |
|---|---|
| `studyContent.ts` AI-literacy bullet and flashcard | "ensure a sufficient level of AI literacy" |
| `studyContent.ts` Key dates + Timeline | High-risk "~August 2026 / 2027"; vague "≈24-36 months" |
| `studyContent.ts` Interplay + Legal instruments | "(proposed) AI Liability Directive" |
| `studyContent.ts` Governance | Board = "coordination" only; no EDPS, no 75a-d, no Art. 101 |
| `studyContent.ts` Scope | FOSS exclusion without the Art. 5 / 50 / systemic-risk caveat |
| `studyContent.ts` Annex III filter | Art. 6(3) without the documentation duty |
| `questionSchema.ts` TOPIC_FOCUS trustworthy-ai | "7 Trustworthy-AI principles" (there are 3 components, 4 principles, 7 requirements) |
| `questionSchema.ts` ANTI_TELL_RULES (rule 2) | Allows absolute words in distractors "if every option uses similar wording". Overridden for field items by `FIELD_ANATOMY_RULES`; left unchanged for verbal. |
| `questionSchema.ts` DIFFICULTY easy | Invites 'always/never' distractors; same override applies. |

No question in the legacy seed bank cites Art. 10(5), the GDPR for EU bodies, or old Art. 4 wording. They are not wrong, they are thin.

## 3. Updated system prompt

Not pasted here (about 13k characters for `ai-act`). It is assembled in code:

- `src/lib/legalGroundTruth.ts`: `CORE_LEGAL_RULES` (amended law is the key, old law only a distractor), `FIELD_ANATOMY_RULES` (Actor / Duty / Number; four distractor types; key never contains absolutes; options within about 20% length; key longest in at most 40% of a batch), and `SYLLABUS_BLOCKS` (15 blocks with facts, mapped to topics by `TOPIC_BLOCKS`).
- Wired in `buildGenerationPrompt` (field topics only) and `buildCritiquePrompt`.

## 4. Seed patch

10 items in `src/data/questions.ts` (ids `omni-01` to `omni-10`, `policy-07`): Art. 4, Art. 4a, Arts. 75a-d, Art. 113 dates, Reg. 2018/1725, Directive 2024/2853, COM(2025) 165/723/724, OWASP LLM 2025, Data Act vs DGA, NIST AI 100-2 poisoning. Each has `optionNotes` with ranks.

Guard: `scripts/verify-legal-ground-truth.mjs` (49 checks).

## Follow-up done (gap fill)

- The 31 legacy field seeds were rewritten. Distractors were made plausible and similar in length. The five AI Act items became Actor/Duty/Number scenarios on amended law (social scoring, FRIA deployer, 10^25 FLOPs + 2-week notification, Art. 50 provider vs deployer). `trust-02` now tests Reg. 2018/1725 Art. 24, `trust-03` lists the HLEG requirements correctly, and `policy-01` tests AI Office vs Board vs EDPS.
- Whole field bank (41 items): key is the longest option in 17% (was 74% on the legacy 31), correct letters A 9 / B 9 / C 11 / D 12 (was A 11 / B 17 / C 3 / D 0), no absolute words in correct options.
- Explanations on rewritten legacy items no longer refer to option letters, so the order can change safely.
- `supersededLawReason()` in `legalGroundTruth.ts` is called from `validateQuestion` for field topics. A generated item is dropped when its key states the old Art. 4 wording, Art. 10(5), a pre-amendment high-risk date, the GDPR for an EU body, a pending AILD, or a Board with fining powers.
- `scripts/verify-legal-ground-truth.mjs` now has 61 checks, including the filter on synthetic bad keys.

## Still open

1. `Question.block` (1-15) now exists, is tagged on all field seeds except ML fundamentals, is requested in generation prompts and validated. Per-block results are shown as a Venn diagram (`BlockVenn.tsx`) for the current run; block is not saved to progress history.
2. Exam composition is 5 x 6 topics (`exam/route.ts:25`); policy and trustworthy-ai blocks share 5 questions each.
3. The filter is pattern-based. It catches the listed errors, not every wrong legal claim.
4. Study content for blocks 9-13 and 15 is one section each.
5. Seed items I wrote (2026 set and the rewritten legacy ones) are not reviewed by a lawyer. Check Art. 24 of Reg. 2018/1725 and the Art. 27 FRIA scope against the texts before relying on them.
