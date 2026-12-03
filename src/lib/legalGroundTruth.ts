import type { Topic } from "@/lib/types";

// Ground truth injected into field-MCQ generation prompts.
//
// Why this exists: the generation model's training data predates Regulation (EU)
// 2026/1744 (Digital Omnibus on AI, adopted 8 July 2026, OJ 24 July 2026, in
// force 27 July 2026). Without these facts it writes pre-amendment law as if it
// were current. Each fact below was checked against the Omnibus text
// (EUR-Lex ELI reg/2026/1744) unless marked "(spec)" which means it comes from
// the EPSO preparation specification and is NOT re-verified here.
//
// Do not cite Commission C(...) document numbers in questions or keys, except
// C(2026) 5054 (Article 50 guidelines, 20 July 2026), which was verified.

export interface SyllabusBlock {
  id: number;
  title: string;
  topic: Topic; // the app topic that owns this block when generating
  facts: string[];
}

export const SYLLABUS_BLOCKS: SyllabusBlock[] = [
  {
    id: 1,
    title: "Scope & definition",
    topic: "ai-act",
    facts: [
      "Art. 3(1): an AI system infers how to generate outputs. Systems that only optimise mathematically or apply fixed rules do not infer and are not AI systems (Commission guidelines on the definition).",
      "Art. 25 role shift: a distributor, importer, deployer or other third party becomes the PROVIDER of a high-risk system if it puts its name or trademark on it, makes a substantial modification, or changes the intended purpose so the system becomes high-risk.",
      "Free and open-source AI is NOT exempt from Art. 5 prohibitions, Art. 50 transparency or systemic-risk GPAI duties.",
    ],
  },
  {
    id: 2,
    title: "Prohibited practices & risk classification",
    topic: "ai-act",
    facts: [
      "Art. 5 prohibitions have cumulative elements (practice + purpose/effect + harm or context). Real-time remote biometric identification in public spaces for law enforcement is prohibited except narrow listed objectives, with prior authorisation.",
      "New Art. 5(1)(ba),(bb): AI generating child sexual abuse material or non-consensual intimate/sexually explicit content of identifiable persons is prohibited. These points apply from 2 December 2026.",
      "Art. 6(1) = Annex I product route; Art. 6(2) = Annex III route. Art. 6(3) derogation: an Annex III system is not high-risk if it performs only a narrow procedural or preparatory task and does not replace or influence human assessment. Profiling of natural persons is always high-risk. The provider must document the assessment.",
    ],
  },
  {
    id: 3,
    title: "High-risk provider vs deployer duties",
    topic: "ai-act",
    facts: [
      "PROVIDER: Art. 9 risk management, 10 data governance, 11 technical documentation, 12 automatic logs, 13 transparency to deployers, 14 human oversight design, 15 accuracy/robustness/cybersecurity, 17 quality management system, 18 documentation kept 10 years, 72 post-market monitoring, 73 serious-incident reporting.",
      "Art. 19: provider keeps automatically generated logs at least six months. DEPLOYER (Art. 26): use per instructions, assign competent human oversight, monitor, keep logs under its control at least six months, inform workers and affected persons, report serious incidents to the provider and authority.",
      "Art. 27 FRIA (before first use; notify the market surveillance authority; may cross-reference a DPIA under amended Art. 27(4)): applies only to Annex III (Art. 6(2)) systems, never Annex I. Who: (a) deployers that are bodies governed by public law or private entities providing public services, for every Annex III area EXCEPT point 2 (critical infrastructure); (b) ALL deployers of Annex III point 5(b) (creditworthiness, not fraud detection) and 5(c) (life and health insurance risk and pricing) systems. Applies from 2 December 2027 with the amended Art. 113.",
    ],
  },
  {
    id: 4,
    title: "GPAI models",
    topic: "ai-act",
    facts: [
      "Art. 51: systemic risk is PRESUMED above 10^25 FLOPs cumulative training compute (or by Commission designation). Art. 52: the provider must notify the Commission without delay and within two weeks of meeting the threshold.",
      "Art. 53 baseline for all GPAI providers: technical documentation, information for downstream providers, copyright-compliance policy, public training-content summary. Art. 55 adds, for systemic risk: model evaluation incl. adversarial testing, systemic-risk assessment and mitigation, serious-incident reporting, cybersecurity.",
      "The GPAI Code of Practice (2025) is voluntary; adherence is a way to show compliance, not a statutory duty. Commission GPAI guidelines use an indicative 10^23 FLOPs criterion for 'is a GPAI model' (not the systemic-risk threshold).",
      "The Commission/AI Office (not national authorities) supervises GPAI models; fines on GPAI providers are Art. 101, up to EUR 15M or 3%.",
    ],
  },
  {
    id: 5,
    title: "Art. 50 transparency & AI literacy",
    topic: "ai-act",
    facts: [
      "PROVIDER: Art. 50(1) design systems so people know they interact with AI; Art. 50(2) machine-readable marking of synthetic audio/image/video/text. DEPLOYER: Art. 50(3) inform people exposed to emotion recognition or biometric categorisation; Art. 50(4) disclose deepfakes and AI-generated text published to inform the public on matters of public interest.",
      "Art. 50 applies from 2 August 2026. Systems placed on the market before that date had until 2 December 2026 to comply with Art. 50(2) marking. Commission guidelines: C(2026) 5054 (20 July 2026).",
      "Art. 4 AI literacy, AMENDED by Reg. 2026/1744: providers and deployers 'shall take measures to support the development of AI literacy' of staff and others operating AI on their behalf, and are not required to guarantee a specific level. The Commission and Member States support and facilitate. SUPERSEDED wording to use only as a false distractor: 'ensure a sufficient level of AI literacy'.",
    ],
  },
  {
    id: 6,
    title: "Governance, timeline, penalties",
    topic: "policy",
    facts: [
      "European AI Office: supervises GPAI models (Chapter V) and enforces under Arts. 88-94 and 101. National market surveillance authorities supervise high-risk systems. The EDPS supervises Union institutions, bodies, offices and agencies. The European AI Board is advisory and coordinating only: no supervisory or fining powers.",
      "Omnibus Arts. 75a-75d: AI Office powers (information requests, inspections, binding commitments, non-compliance decisions, procedural rights) over operators of AI systems in Art. 75(1), i.e. systems built on a GPAI model by the same provider, and systems that are or are integrated into very large online platforms/search engines. They do NOT apply to GPAI model providers as such.",
      "Art. 113 as amended: Chapters I-II (incl. Art. 4 and Art. 5) apply from 2 Feb 2025; GPAI from 2 Aug 2025; general application 2 Aug 2026; Chapter III Sections 1-3 high-risk requirements from 2 Dec 2027 for Annex III systems and 2 Aug 2028 for Annex I systems. Art. 50 was NOT deferred. The unamended schedule (2 Aug 2026 / 2 Aug 2027 for high-risk) is a SUPERSEDED distractor.",
      "Art. 99 fines: prohibited practices EUR 35M or 7%; most other operator duties EUR 15M or 3%; incorrect information to authorities EUR 7.5M or 1%; for SMEs and small mid-caps the LOWER amount applies. Art. 101: GPAI provider fines up to EUR 15M or 3%, imposed by the Commission.",
    ],
  },
  {
    id: 7,
    title: "Trustworthy AI (HLEG 2019, ALTAI 2020)",
    topic: "trustworthy-ai",
    facts: [
      "Ethics Guidelines for Trustworthy AI (HLEG, 2019): THREE components (lawful, ethical, robust); FOUR ethical principles (respect for human autonomy, prevention of harm, fairness, explicability); SEVEN key requirements (human agency and oversight; technical robustness and safety; privacy and data governance; transparency; diversity, non-discrimination and fairness; societal and environmental well-being; accountability).",
      "Never call the seven requirements 'principles'. ALTAI (2020) is the HLEG self-assessment list built on the seven requirements.",
    ],
  },
  {
    id: 8,
    title: "Risk-management frameworks",
    topic: "trustworthy-ai",
    facts: [
      "NIST AI RMF 1.0 core functions: GOVERN, MAP, MEASURE, MANAGE. NIST AI 600-1 is the Generative AI Profile: voluntary, suggested actions. NIST SP 1270 names three bias categories: systemic, computational/statistical, human-cognitive.",
      "NIST AI RMF is not the NIST Cybersecurity Framework (CSF). Neither is binding in the EU.",
    ],
  },
  {
    id: 9,
    title: "AI security",
    topic: "genai-rag",
    facts: [
      "NIST AI 100-2 (2025) adversarial-ML taxonomy: evasion, poisoning, privacy attacks, plus generative-AI attacks such as direct and indirect prompt injection (indirect = malicious instructions in retrieved or third-party content).",
      "OWASP Top 10 for LLM Applications 2025: LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM03 Supply Chain, LLM04 Data and Model Poisoning, LLM05 Improper Output Handling, LLM06 Excessive Agency, LLM07 System Prompt Leakage, LLM08 Vector and Embedding Weaknesses, LLM09 Misinformation, LLM10 Unbounded Consumption.",
      "ENISA AI cybersecurity framework (FAICP) has three layers: cybersecurity foundations, AI-specific measures, sector-specific practices (spec).",
    ],
  },
  {
    id: 10,
    title: "GenAI architecture & controls",
    topic: "genai-rag",
    facts: [
      "Prompting changes instructions; RAG adds fresh or private knowledge at query time with provenance; fine-tuning changes behaviour/style/format, not fresh facts; agents add tool use, so they need least-privilege tools and approval gates for consequential actions.",
      "EDPS orientations on generative AI for EU institutions (2025 update) apply to EU institutions as controllers under Reg. 2018/1725 (spec).",
    ],
  },
  {
    id: 11,
    title: "Lifecycle, MLOps & post-market monitoring",
    topic: "mlops",
    facts: [
      "Audit artefacts: Art. 12 automatic logs, Art. 19 retention (at least six months), Art. 17 QMS, Art. 72 post-market monitoring plan, Art. 73 serious-incident reports.",
      "NIST SP 800-218A = SSDF community profile for generative AI and dual-use foundation models. NIST SP 800-145 defines cloud computing (5 characteristics, 3 service models, 4 deployment models). NIST SP 800-144 covers public-cloud security and the shared-responsibility split (spec).",
    ],
  },
  {
    id: 12,
    title: "Personal data in AI",
    topic: "trustworthy-ai",
    facts: [
      "EU institutions, bodies, offices and agencies process personal data under Regulation (EU) 2018/1725, supervised by the EDPS. Lawful grounds are Art. 5(1)(a)-(e) only (public-interest task or official authority, legal obligation, contract, consent, vital interests): there is NO legitimate-interest ground at all. Art. 24 is the counterpart of GDPR Art. 22 (solely automated decisions). GDPR (2016/679) is the SUPERSEDED-LAW/NEIGHBOURING-INSTRUMENT distractor for these scenarios.",
      "EDPB Opinion 28/2024: model anonymity is assessed case by case; legitimate interest for AI development is a three-step test (legitimate interest, necessity, balancing) and is available under the GDPR only, not to EU institutions.",
      "Bias detection with special-category data: new Art. 4a of the AI Act (Reg. 2026/1744) replaces the old Art. 10(5), which was deleted. Art. 4a covers providers of high-risk systems and, exceptionally, providers and deployers of other systems, only where strictly necessary, with safeguards: technical limits on re-use, state-of-the-art security/pseudonymisation, access controls, no transfer to other parties, deletion once bias is corrected or the retention period ends, and records of why it was strictly necessary.",
    ],
  },
  {
    id: 13,
    title: "Data governance for AI",
    topic: "mlops",
    facts: [
      "AI Act Art. 10: training, validation and testing data relevant, sufficiently representative and, to the best extent possible, free of errors and complete.",
      "Data Act (Reg. (EU) 2023/2854): access to data generated by connected products and related services, cloud switching. Data Governance Act (Reg. (EU) 2022/868): data intermediation services, data altruism organisations, re-use of protected public-sector data. Neither replaces the GDPR.",
    ],
  },
  {
    id: 14,
    title: "Product safety & liability",
    topic: "policy",
    facts: [
      "Directive (EU) 2024/2853 (new Product Liability Directive): software, including AI systems, is a 'product' (Art. 4); commercial open-source software is covered, non-commercial is not; defectiveness can reflect the ability to keep learning after placement on the market (Art. 7); courts can order disclosure of evidence (Art. 9) and presumptions of defectiveness/causation apply (Art. 10). Applies to products placed on the market or put into service after 9 December 2026; Directive 85/374/EEC governs earlier products (Arts. 2(1), 21).",
      "Directive 2024/2853 further: Art. 2(2) excludes free and open-source software developed or supplied OUTSIDE a commercial activity (commercial open-source is in scope). Art. 8: liability runs along the chain (manufacturer, component maker, importer, authorised representative, fulfilment provider, distributor as fallback), and whoever substantially modifies a product is treated as its manufacturer. Art. 11(1)(e) is the development-risk defence; Art. 18 lets Member States maintain or introduce derogations for specific product categories. Art. 16: limitation period of 3 years from awareness of damage, defect and liable operator. Art. 17: expiry 10 years from placing on the market (or from substantial modification), 25 years for latent personal injury.",
      "The AI Liability Directive proposal was withdrawn by the Commission; do not present it as pending law.",
    ],
  },
  {
    id: 15,
    title: "EU AI policy & attribution",
    topic: "policy",
    facts: [
      "EuroHPC Regulation (EU) 2024/1732 enabled AI Factories. AI Continent Action Plan COM(2025) 165: AI Factories, AI Gigafactories, InvestAI. Apply AI Strategy COM(2025) 723: 'AI first' policy for public and private uptake. AI-in-Science Strategy COM(2025) 724: RAISE. Interoperable Europe Act (Reg. (EU) 2024/903) governs cross-border interoperability of public services (spec).",
    ],
  },
];

// Which blocks each generatable field topic should rotate through.
export const TOPIC_BLOCKS: Partial<Record<Topic, number[]>> = {
  "ai-act": [1, 2, 3, 4, 5],
  policy: [6, 14, 15],
  "trustworthy-ai": [7, 8, 12],
  "genai-rag": [9, 10],
  mlops: [11, 13],
};

// Topics where a legal/standards fact block is relevant.
export function blocksForTopic(topic: Topic): SyllabusBlock[] {
  const ids = TOPIC_BLOCKS[topic];
  if (!ids) return [];
  return SYLLABUS_BLOCKS.filter((b) => ids.includes(b.id));
}

// Facts that must hold in EVERY field item that touches EU law, whatever the topic.
export const CORE_LEGAL_RULES =
  " LEGAL GROUND TRUTH (current law, December 2026 — overrides anything you remember):" +
  " the AI Act (Reg. 2024/1689) was amended by Regulation (EU) 2026/1744 (Digital Omnibus" +
  " on AI, in force 27 July 2026). Use the amended rules as the CORRECT answer and the" +
  " pre-amendment rules only as FALSE distractors. Key changes: Art. 4 AI literacy now" +
  " 'take measures to support' (not 'ensure a sufficient level'); new Art. 4a replaces" +
  " the deleted Art. 10(5) as the special-category-data gateway for bias detection;" +
  " Chapter III high-risk duties apply from 2 Dec 2027 (Annex III) and 2 Aug 2028 (Annex I);" +
  " new Arts. 75a-75d give the AI Office powers over certain systems; new Art. 5(1)(ba)/(bb)" +
  " prohibitions apply from 2 Dec 2026. Reg. (EU) 2018/1725 (not the GDPR) governs EU" +
  " institutions and has no legitimate-interest basis; the EDPS supervises them." +
  " Never cite Commission C(...) document numbers as facts. Never state the seven" +
  " Trustworthy-AI requirements as 'principles' (there are 3 components, 4 ethical" +
  " principles, 7 requirements).";

// 3-fact anatomy + distractor taxonomy, for ALL field topics.
export const FIELD_ANATOMY_RULES =
  " ITEM ANATOMY (critical): each item must test fast recognition of three facts in an" +
  " operational scenario — (1) WHO is competent or obliged (provider, deployer, AI Office," +
  " national authority, EDPS, Board), (2) WHICH exact legal duty or technical control" +
  " applies, and (3) WHICH exact number, deadline or threshold governs. The stem must" +
  " make all three necessary; do not write items that test only one." +
  " DISTRACTOR TAXONOMY: across a batch, every item must contain at least one distractor of" +
  " these types, and every type must appear: (a) SWAPPED ACTOR (provider vs deployer; AI" +
  " Office vs national authorities vs EDPS); (b) NEIGHBOURING INSTRUMENT (GDPR vs Reg." +
  " 2018/1725 for EU bodies; Data Act vs GDPR; NIST AI RMF vs CSF; Art. 50(2) vs 50(4));" +
  " (c) SUPERSEDED LAW (pre-Omnibus wording or dates, labelled as such in the" +
  " explanation); (d) WRONG NUMBER (adjacent threshold, deadline or fine tier)." +
  " OPTION-FORM RULES (override any softer rule above): the correct option must NOT contain" +
  " 'always', 'never', 'in all cases', 'only' or 'all'; those words may appear in at most" +
  " one false distractor per item. Keep all options within about 20% of each other in" +
  " character length. Across a batch, the correct option may be the single longest option" +
  " in at most 40% of the items.";

// Which blocks to draw from, as prompt text, for one topic.
export function blockCoverageNote(topic: Topic): string {
  const blocks = blocksForTopic(topic);
  if (blocks.length === 0) return "";
  const list = blocks
    .map((b) => `Block ${b.id} (${b.title}): ${b.facts.join(" ")}`)
    .join(" || ");
  return (
    " SYLLABUS BLOCKS FOR THIS TOPIC — spread the batch across them, with no block" +
    " repeated until every block has been used: " +
    list
  );
}

// Post-generation filter. The model may still state pre-amendment law as the
// correct answer despite the prompt. Returns the reason when the CORRECT option
// (or the stem's premise) asserts superseded law, otherwise null. Callers drop
// the item. Conservative on purpose: it only flags patterns that are wrong in
// every context, and lets an option mention old law when it labels it as old.
const OLD_MARKER = /original|supersed|previous|formerly|before the omnibus|pre-amendment|deleted|replaced/i;
const EU_BODY_STEM = /\b(EU|Union) (institution|body|bodies|agency|agencies|office)s?\b|\bCommission DG\b|\bEDPS\b|\bexecutive agency\b/i;

export function supersededLawReason(stem: string, correctOption: string): string | null {
  const c = correctOption;
  if (/ensure (that )?(a|an) sufficient level of AI literacy/i.test(c) && !OLD_MARKER.test(c)) {
    return "pre-amendment Art. 4 wording";
  }
  if (/\b(Article|Art\.)\s*10\(5\)/i.test(c) && !OLD_MARKER.test(c)) {
    return "Art. 10(5) was deleted; the gateway is Art. 4a";
  }
  if (/\b2 August 202[67]\b/.test(c) && /high-risk|Annex III|Annex I\b|Chapter III/i.test(stem + " " + c) &&
      !/2 December 2027|2 August 2028/.test(c) && !OLD_MARKER.test(c)) {
    return "pre-amendment high-risk application date";
  }
  if (EU_BODY_STEM.test(stem) && /\bGDPR\b|2016\/679/.test(c) && !/2018\/1725/.test(c) && !OLD_MARKER.test(c)) {
    return "GDPR given as the regime for an EU institution (Reg. 2018/1725 applies)";
  }
  if (/AI Liability Directive/i.test(c) && /\b(proposed|pending|will|forthcoming)\b/i.test(c)) {
    return "the AI Liability Directive proposal was withdrawn";
  }
  if (/\bBoard\b/.test(c) && /\b(fine|fines|sanction|supervis)/i.test(c) && !/\b(no|not|cannot|without|only advis)/i.test(c)) {
    return "the AI Board has no supervisory or fining powers";
  }
  return null;
}

// Accept a block tag only when it is an integer 1-15; anything else is dropped
// (never fail a whole question over a bad tag).
export function parseBlock(raw: unknown): number | undefined {
  const n = typeof raw === "string" && /^\d+$/.test(raw.trim()) ? Number(raw) : raw;
  return typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= SYLLABUS_BLOCKS.length ? n : undefined;
}

export const BLOCK_TAG_RULE =
  " BLOCK TAG: set \"block\" to the syllabus block number (1-15) that the item mainly tests," +
  " using the blocks listed for this topic; use null when the item fits none of them.";

export interface BlockCoverage {
  id: number;
  title: string;
  count: number;
}

// Count tagged items per syllabus block (all 15 are listed, zeros included).
export function blockCoverage(questions: { block?: number }[]): BlockCoverage[] {
  return SYLLABUS_BLOCKS.map((b) => ({
    id: b.id,
    title: b.title,
    count: questions.filter((q) => q.block === b.id).length,
  }));
}
