import type { Topic } from "@/lib/types";

// Hand-authored study content for the AI field topics (the ranking test).
// NOT LLM-generated — accuracy matters for the ranking test. Concept notes are
// grounded in well-established facts; candidates should still verify exact
// figures (thresholds, article numbers, dates) against the primary sources,
// since the exam tests precise detail. Each topic has:
//  - concepts: structured sections with key points
//  - flashcards: term -> concise definition for active recall
//  - a short "verify against" pointer to the primary source

export interface ConceptSection {
  heading: string;
  points: string[]; // each a concise, factual bullet
}

export interface Flashcard {
  front: string; // term or question
  back: string; // concise answer/definition
}

export interface StudyContent {
  topic: Topic;
  summary: string; // one-paragraph orientation
  verifyAgainst: string; // primary source to confirm exact details
  concepts: ConceptSection[];
  flashcards: Flashcard[];
}

export const STUDY_CONTENT: Partial<Record<Topic, StudyContent>> = {
  "ai-act": {
    topic: "ai-act",
    summary:
      "The EU AI Act (Regulation (EU) 2024/1689) is the world's first comprehensive horizontal AI law. It is a RISK-BASED framework: obligations scale with the risk an AI system poses, from banned practices down to minimal-risk systems with no obligations. Learn the four risk tiers, what sits in each, the GPAI rules, who enforces it, and the timeline.",
    verifyAgainst: "Regulation (EU) 2024/1689 — the AI Act text on EUR-Lex. Check Articles 5, 6, Annex III, and the GPAI chapter for exact wording.",
    concepts: [
      {
        heading: "The four risk tiers",
        points: [
          "UNACCEPTABLE risk → PROHIBITED (Article 5). Banned outright.",
          "HIGH risk → permitted but heavily regulated (conformity assessment, risk management, human oversight, logging, documentation). Listed in Annex III + products under Annex I.",
          "LIMITED risk → transparency obligations only (Article 50): users must be told they are interacting with AI; deepfakes/AI content must be labelled.",
          "MINIMAL risk → no obligations (e.g. spam filters, AI in video games). The vast majority of systems.",
        ],
      },
      {
        heading: "Prohibited practices (Article 5)",
        points: [
          "Social scoring by public authorities.",
          "Manipulative or deceptive techniques that cause significant harm.",
          "Exploiting vulnerabilities (age, disability, socio-economic situation).",
          "Untargeted scraping of facial images to build recognition databases.",
          "Emotion recognition in workplaces and schools (with narrow exceptions).",
          "Real-time remote biometric identification in public spaces by law enforcement (narrow exceptions, prior authorisation).",
          "Biometric categorisation inferring sensitive attributes (race, political views, etc.).",
        ],
      },
      {
        heading: "High-risk systems (Annex III examples)",
        points: [
          "Employment: recruitment, candidate evaluation, promotion/termination decisions.",
          "Education: admissions, scoring exams.",
          "Essential services: creditworthiness/credit scoring, insurance risk, emergency services dispatch.",
          "Law enforcement, migration/border control, administration of justice.",
          "Critical infrastructure safety components; certain medical devices (Annex I).",
          "Obligations: risk management system, data governance, technical documentation, logging, transparency, human oversight, accuracy/robustness/cybersecurity, conformity assessment + CE marking.",
        ],
      },
      {
        heading: "General-Purpose AI (GPAI) models",
        points: [
          "GPAI = models trained on broad data, usable for many tasks (e.g. large language models).",
          "All GPAI providers: technical documentation, copyright policy, summary of training data.",
          "GPAI with SYSTEMIC RISK: extra obligations (model evaluation, adversarial testing, incident reporting, cybersecurity).",
          "Systemic risk is PRESUMED when cumulative training compute exceeds 10^25 FLOPs (floating-point operations).",
        ],
      },
      {
        heading: "Governance & enforcement",
        points: [
          "European AI Office (within the Commission) oversees GPAI models and coordinates consistent application.",
          "European Artificial Intelligence Board — advisory and coordinating only, with NO supervisory or fining powers.",
          "National market surveillance authorities supervise high-risk AI systems; the EDPS supervises Union institutions, bodies, offices and agencies.",
          "Omnibus Arts. 75a-75d: the AI Office gets information, inspection, commitment and decision powers over systems under Art. 75(1) (systems built on a GPAI model by the same provider; systems that are or are integrated into very large online platforms/search engines), not over GPAI model providers as such. GPAI model fines sit under Art. 101 (up to €15M or 3%).",
          "National competent authorities enforce at Member State level.",
          "Penalties scale by severity: up to €35m or 7% of global annual turnover for prohibited-practice breaches (highest tier); lower tiers for other breaches.",
        ],
      },
      {
        heading: "Timeline (phased application)",
        points: [
          "Entered into force August 2024.",
          "Prohibitions and AI literacy apply first (2 February 2025). GPAI rules from 2 August 2025.",
          "General application: 2 August 2026, including Article 50 transparency.",
          "Regulation (EU) 2026/1744 (Digital Omnibus on AI) deferred the Chapter III high-risk requirements: 2 December 2027 for Annex III systems, 2 August 2028 for Annex I systems.",
          "The original dates (2 August 2026 and 2 August 2027 for high-risk) are superseded.",
        ],
      },
      {
        heading: "Scope & key definitions",
        points: [
          "'AI system' (aligned with the OECD definition): a machine-based system that, for explicit or implicit objectives, infers from input how to generate outputs (predictions, content, recommendations, decisions) that can influence environments.",
          "Applies to PROVIDERS (develop/place on market), DEPLOYERS (use under their authority), importers, distributors — extraterritorial: applies if output is used in the EU, wherever the provider sits.",
          "Exclusions: military/defence/national-security use, pure scientific R&D, and some free-and-open-source AI. Open-source AI is still subject to Art. 5, Art. 50 and the systemic-risk GPAI duties.",
        ],
      },
      {
        heading: "High-risk — the two routes to being 'high-risk'",
        points: [
          "Route 1 (Annex I): AI that is a safety component of a product already covered by EU product-safety law (machinery, medical devices, toys, etc.) requiring third-party conformity assessment.",
          "Route 2 (Annex III): the eight listed areas — biometrics; critical infrastructure; education; employment; access to essential private/public services (incl. credit, insurance); law enforcement; migration/asylum/border control; administration of justice & democratic processes.",
          "Filter (Art. 6(3)): an Annex III system is NOT high-risk if it performs only a narrow procedural or preparatory task and does not replace human assessment, but the provider must document that assessment. Profiling of natural persons is always high-risk.",
        ],
      },
      {
        heading: "Provider obligations for high-risk systems",
        points: [
          "Risk management system (continuous, across the lifecycle).",
          "Data governance: relevant, representative, error-free-as-far-as-possible training/validation/test data.",
          "Technical documentation + automatic record-keeping (logs).",
          "Transparency & instructions for use to deployers.",
          "Human oversight by design; accuracy, robustness & cybersecurity.",
          "Quality management system; conformity assessment; EU declaration of conformity + CE marking; registration in the EU database.",
        ],
      },
      {
        heading: "Deployer obligations for high-risk systems",
        points: [
          "Use in line with the instructions; ensure human oversight by competent persons.",
          "Monitor operation; keep logs; inform the provider/authority of risks or serious incidents.",
          "Fundamental Rights Impact Assessment (FRIA, Art. 27), before first use, for Annex III systems only: deployers that are public-law bodies or private entities providing public services (all Annex III areas except point 2, critical infrastructure), plus ALL deployers of credit-scoring (5(b)) and life/health-insurance (5(c)) systems. Notify the market surveillance authority; a DPIA can be cross-referenced. Applies from 2 December 2027.",
          "Inform affected persons where required; cooperate with authorities.",
        ],
      },
      {
        heading: "Transparency obligations (Article 50)",
        points: [
          "Chatbots: tell people they're interacting with an AI (unless obvious).",
          "Synthetic content (text/image/audio/video) must be marked machine-readable as AI-generated.",
          "Deepfakes must be disclosed; AI-generated text on matters of public interest must be disclosed.",
          "Emotion-recognition / biometric-categorisation systems must inform the people exposed.",
        ],
      },
      {
        heading: "GPAI — detail",
        points: [
          "All GPAI: technical documentation, info to downstream providers, EU copyright-law compliance policy, public summary of training content.",
          "Open-source GPAI get lighter obligations UNLESS they carry systemic risk.",
          "Systemic-risk GPAI (>10^25 FLOPs or designated): model evaluations incl. adversarial testing (red-teaming), systemic-risk assessment & mitigation, serious-incident tracking/reporting, adequate cybersecurity.",
          "Codes of Practice bridge the gap until harmonised standards exist.",
        ],
      },
      {
        heading: "Penalty tiers (exact)",
        points: [
          "Prohibited-practice (Art. 5) breaches: up to €35,000,000 or 7% of total worldwide annual turnover, whichever is higher.",
          "Most other obligation breaches: up to €15,000,000 or 3%.",
          "Supplying incorrect/incomplete/misleading information to authorities: up to €7,500,000 or 1%.",
          "SMEs/start-ups: the LOWER of the fixed amount or percentage applies.",
        ],
      },
      {
        heading: "AD8-level nuances & common traps",
        points: [
          "'Placing on the market' vs 'putting into service' vs 'making available' — distinct legal acts; obligations attach at specific points.",
          "A DEPLOYER can become a PROVIDER (and take on provider duties) if they put their name on a high-risk system, substantially modify it, or change its intended purpose.",
          "'Substantial modification' of a high-risk system re-triggers conformity assessment.",
          "Real-time vs POST remote biometric ID: real-time in public spaces for law enforcement is prohibited (with narrow exceptions); post (retrospective) is high-risk, not prohibited.",
          "The Annex III 'narrow-task' exemption does NOT apply if the system profiles natural persons — profiling is always high-risk.",
          "GPAI ≠ high-risk: they are separate regimes. A GPAI model can be integrated into a high-risk system, but the GPAI rules and high-risk rules are distinct chapters.",
          "The AI Act is a PRODUCT-SAFETY-style regulation (New Legislative Framework): CE marking, notified bodies, harmonised standards, market surveillance — not a pure fundamental-rights instrument.",
        ],
      },
      {
        heading: "Digital Omnibus on AI — Regulation (EU) 2026/1744 (in force 27 July 2026)",
        points: [
          "Article 4 AI literacy: 'take measures to support' replaces 'ensure a sufficient level'.",
          "New Article 4a is the legal gateway to process special-category personal data for bias detection and correction. It replaces the deleted Article 10(5). It covers providers of high-risk systems and, exceptionally, providers and deployers of other systems, only where strictly necessary and with safeguards (no transfer to other parties, deletion once the bias is corrected, records of necessity).",
          "Article 113: Chapter III high-risk duties now apply from 2 December 2027 (Annex III) and 2 August 2028 (Annex I).",
          "Articles 75a-75d: AI Office supervisory powers over Art. 75(1) operators.",
          "New prohibitions (Art. 5(1)(ba),(bb), from 2 December 2026): AI generating child sexual abuse material or non-consensual intimate content of identifiable persons.",
          "Open-source AI is NOT exempt from Art. 5, Art. 50 transparency or systemic-risk GPAI duties.",
          "Article 6(3): an Annex III system that does only a narrow procedural or preparatory task and does not replace human assessment is not high-risk, but the provider must document that assessment, and profiling of natural persons is always high-risk.",
          "Article 3(1): systems that only optimise mathematically or apply fixed rules do not infer, so are not AI systems.",
        ],
      },
      {
        heading: "Interplay with other law (AD8)",
        points: [
          "GDPR still applies in full to personal-data processing by AI; the AI Act is additional, not a replacement.",
          "When the controller is an EU institution, body, office or agency, Regulation (EU) 2018/1725 applies instead of the GDPR, and the EDPS supervises. Its lawful grounds are Art. 5(1)(a)-(e) only, with no legitimate-interest ground.",
          "AI Act lex specialis for AI systems; sectoral law (medical devices MDR, machinery) integrates via Annex I.",
          "Civil liability: the new Product Liability Directive (EU) 2024/2853 treats software, including AI, as a product (Art. 4), counts post-market learning in defectiveness (Art. 7), allows evidence disclosure (Art. 9) and presumptions (Art. 10), and applies to products placed on the market after 9 December 2026. The AI Liability Directive proposal was withdrawn.",
          "Fundamental Rights: the Act operationalises the Charter; FRIA links high-risk deployment to rights impact.",
        ],
      },
      {
        heading: "Conformity assessment & standards",
        points: [
          "Most Annex III high-risk systems use INTERNAL control (self-assessment); some (e.g. certain biometrics) need a NOTIFIED BODY (third party).",
          "Harmonised standards (from CEN/CENELEC, mandated by the Commission) give a PRESUMPTION OF CONFORMITY.",
          "Outputs: EU declaration of conformity, CE marking, registration in the EU database of high-risk systems.",
          "Post-market monitoring + serious-incident reporting are ongoing obligations after deployment.",
        ],
      },
      {
        heading: "Key dates (verify exact)",
        points: [
          "Entry into force: 1 August 2024.",
          "Prohibitions (Art. 5) and AI literacy (Art. 4): 2 February 2025.",
          "GPAI obligations: 2 August 2025.",
          "General application and Article 50 transparency: 2 August 2026 (systems already on the market had until 2 December 2026 for Art. 50(2) marking).",
          "High-risk (Annex III, Art. 6(2)) requirements: 2 December 2027, as amended by Reg. (EU) 2026/1744 (originally 2 August 2026).",
          "High-risk (Annex I, Art. 6(1)) requirements: 2 August 2028, as amended (originally 2 August 2027).",
          "New prohibitions on AI-generated child sexual abuse material and non-consensual intimate content (Art. 5(1)(ba),(bb)): from 2 December 2026.",
        ],
      },
      {
        heading: "AI literacy, data governance, records and explanation (Annex II duties 2(d), 2(f))",
        points: [
          "AI literacy (Article 4), as amended by Regulation (EU) 2026/1744: providers and deployers must take measures to SUPPORT the development of AI literacy of their staff and others operating AI systems on their behalf. They need not guarantee a specific level; the Commission and Member States support and facilitate. The earlier wording ('ensure a sufficient level') is superseded. Applies from 2 February 2025, alongside the prohibitions.",
          "Data and data governance (Article 10): training, validation and testing data for high-risk systems must be relevant, sufficiently representative and, to the best extent possible, free of errors and complete. Governance covers design choices, data origin, preparation, and bias examination.",
          "Technical documentation (Article 11) and record-keeping (Article 12): high-risk systems must be documented and must log events automatically over their lifetime, which supports traceability and auditing.",
          "Right to explanation (Article 86): a person affected by a decision based mainly on a high-risk system's output, with legal or similarly significant effects, may ask the deployer for a clear explanation of the system's role in the decision.",
        ],
      },
    ],
    flashcards: [
      { front: "What does AI literacy (Article 4) require?", back: "Since Reg. (EU) 2026/1744, providers and deployers must take measures to SUPPORT AI literacy of their staff (the old 'ensure a sufficient level' wording is superseded). Applies from 2 Feb 2025." },
      { front: "What must training data for high-risk systems be (Art. 10)?", back: "Relevant, sufficiently representative and, as far as possible, free of errors and complete; subject to bias examination." },
      { front: "Which articles cover technical documentation and automatic logging?", back: "Article 11 (technical documentation) and Article 12 (record-keeping)." },
      { front: "What does Article 86 give an affected person?", back: "A right to a clear explanation from the deployer of the high-risk system's role in a decision with significant effects on them." },
      { front: "What regulation is the EU AI Act?", back: "Regulation (EU) 2024/1689." },
      { front: "On what basis does the AI Act classify systems?", back: "Risk: unacceptable / high / limited / minimal." },
      { front: "Which risk tier is PROHIBITED?", back: "Unacceptable risk (Article 5)." },
      { front: "Where are high-risk use cases listed?", back: "Annex III (plus Annex I products)." },
      { front: "Obligation for limited-risk systems?", back: "Transparency (Article 50) — tell users it's AI; label AI content/deepfakes." },
      { front: "What triggers 'systemic risk' presumption for GPAI?", back: "Cumulative training compute > 10^25 FLOPs." },
      { front: "Who oversees GPAI models?", back: "The European AI Office (within the Commission)." },
      { front: "Max penalty tier?", back: "Up to €35m or 7% of global annual turnover (prohibited-practice breaches)." },
      { front: "Is recruitment AI high-risk?", back: "Yes — employment/recruitment is listed in Annex III." },
      { front: "Example of a prohibited practice?", back: "Social scoring by public authorities; untargeted facial-image scraping; workplace emotion recognition." },
      { front: "Two routes to being 'high-risk'?", back: "Annex I (safety component of a regulated product) OR Annex III (one of the 8 listed areas)." },
      { front: "Who are 'providers' vs 'deployers'?", back: "Providers develop/place the system on the market; deployers use it under their own authority." },
      { front: "Does the AI Act apply outside the EU?", back: "Yes — extraterritorial: it applies if the system's output is used in the EU." },
      { front: "What must synthetic/AI content carry (Art. 50)?", back: "A machine-readable mark that it is AI-generated; deepfakes must be disclosed." },
      { front: "What is a FRIA?", back: "Fundamental Rights Impact Assessment (Art. 27) — before first use, for Annex III systems: public-law bodies and private public-service providers (except Annex III point 2), and all deployers of credit-scoring and life/health-insurance systems. From 2 Dec 2027." },
      { front: "Penalty for other (non-Art.5) obligation breaches?", back: "Up to €15m or 3% of worldwide annual turnover." },
      { front: "Which uses are excluded from the AI Act?", back: "Military/defence/national security, pure scientific R&D, and (largely) FOSS unless high-risk/GPAI." },
      { front: "What definition of 'AI system' does the Act align with?", back: "The OECD definition — a machine-based system that infers from inputs how to generate outputs influencing environments." },
      { front: "What do systemic-risk GPAI providers must do extra?", back: "Model evaluations/red-teaming, systemic-risk mitigation, incident reporting, cybersecurity." },
      { front: "When did the AI Act enter into force?", back: "1 August 2024 (prohibitions ~6 months later, high-risk ~24 months) — verify exact dates." },
      { front: "What gives a 'presumption of conformity'?", back: "Conformity with harmonised standards (CEN/CENELEC)." },
      { front: "Internal control vs notified body?", back: "Most Annex III use self-assessment; some (e.g. certain biometrics) need a third-party notified body." },
      { front: "Two ongoing post-deployment obligations?", back: "Post-market monitoring and serious-incident reporting." },
    ],
  },

  "ml-fundamentals": {
    topic: "ml-fundamentals",
    summary:
      "Core machine-learning concepts: the three learning paradigms, the bias–variance tradeoff, over/underfitting and how to control them, the train/validation/test split, and the metrics used to evaluate models. These are the building blocks every other AI topic rests on.",
    verifyAgainst: "A standard ML reference (e.g. the scikit-learn user guide, or Goodfellow et al. 'Deep Learning' for depth).",
    concepts: [
      {
        heading: "Learning paradigms",
        points: [
          "SUPERVISED: learns from labelled input–output pairs (classification, regression).",
          "UNSUPERVISED: finds structure in unlabelled data (clustering, dimensionality reduction).",
          "REINFORCEMENT: an agent learns by trial and error from rewards/penalties.",
          "(Semi-supervised and self-supervised sit between supervised and unsupervised.)",
        ],
      },
      {
        heading: "Over/underfitting & bias–variance",
        points: [
          "OVERFITTING: great on training data, poor on unseen data — the model memorised noise. High variance.",
          "UNDERFITTING: poor on both training and test data — the model is too simple. High bias.",
          "Bias–variance tradeoff: reducing one tends to increase the other; aim for the balance that minimises total error.",
        ],
      },
      {
        heading: "Controlling overfitting",
        points: [
          "Regularisation: L1 (lasso), L2 (ridge), dropout (neural nets) — penalise complexity.",
          "More/better training data; data augmentation.",
          "Early stopping; cross-validation; simpler model/fewer parameters.",
        ],
      },
      {
        heading: "Data splits & validation",
        points: [
          "TRAIN: fit the model. VALIDATION: tune hyperparameters / select models. TEST: final unbiased estimate — touch once.",
          "k-fold cross-validation: rotate the validation fold to use data efficiently.",
          "Never let test data influence training (data leakage inflates results).",
        ],
      },
      {
        heading: "Evaluation metrics",
        points: [
          "Classification: accuracy, precision, recall, F1, ROC-AUC, confusion matrix.",
          "Precision = of predicted positives, how many are right; Recall = of actual positives, how many caught.",
          "Imbalanced data: accuracy misleads — prefer precision/recall/F1.",
          "Regression: MAE, MSE/RMSE, R².",
        ],
      },
      {
        heading: "Common algorithms",
        points: [
          "Linear/logistic regression — simple, interpretable baselines.",
          "Decision trees → random forests & gradient boosting (XGBoost) — strong on tabular data.",
          "SVM (support vector machines); k-NN; naive Bayes.",
          "k-means (clustering); PCA (dimensionality reduction) — unsupervised.",
        ],
      },
      {
        heading: "Neural networks & deep learning",
        points: [
          "Neurons in layers; weights + bias; non-linear ACTIVATION functions (ReLU, sigmoid, tanh).",
          "'Deep' = many hidden layers; learns hierarchical features automatically.",
          "CNNs for images (convolutions); RNN/LSTM for sequences; transformers now dominate sequences.",
          "Deep learning needs lots of data + compute vs classical ML.",
        ],
      },
      {
        heading: "How models learn (training)",
        points: [
          "LOSS FUNCTION measures prediction error (e.g. cross-entropy, MSE).",
          "GRADIENT DESCENT adjusts weights to reduce loss; BACKPROPAGATION computes the gradients.",
          "LEARNING RATE sets step size: too high → diverges, too low → slow.",
          "EPOCH = one full pass over the training data; mini-batches speed this up.",
        ],
      },
      {
        heading: "Features & data",
        points: [
          "FEATURE ENGINEERING: creating/selecting informative inputs — often decisive for classical ML.",
          "Normalisation/standardisation puts features on comparable scales.",
          "Encoding categoricals (one-hot, embeddings); handling missing values.",
          "The 'curse of dimensionality': too many features relative to samples hurts.",
        ],
      },
      {
        heading: "Hyperparameters vs parameters",
        points: [
          "PARAMETERS are learned from data (weights).",
          "HYPERPARAMETERS are set before training (learning rate, tree depth, #layers) and tuned on validation.",
          "Tuning methods: grid search, random search, Bayesian optimisation.",
        ],
      },
      {
        heading: "Beyond ML: the wider AI field (often tested)",
        points: [
          "AI ⊃ ML ⊃ deep learning: AI is the broad field; ML learns from data; deep learning uses deep neural nets. Don't conflate them.",
          "SYMBOLIC / 'good old-fashioned AI': rules, logic, knowledge representation, expert systems, search (e.g. A*, minimax) — not learned from data.",
          "Search & optimisation: breadth/depth-first, heuristic (A*), constraint satisfaction, genetic algorithms.",
          "Knowledge representation: ontologies, knowledge graphs, semantic web.",
          "Turing test; 'narrow' vs 'general' (AGI) AI; the symbolic-vs-connectionist debate.",
          "NLP tasks: classification, NER, translation, summarisation, QA; computer vision: detection, segmentation, classification.",
        ],
      },
      {
        heading: "AD8-level nuances & traps",
        points: [
          "Correlation ≠ causation: standard ML learns associations, not causal effects — important for policy use.",
          "Precision/recall TRADE OFF via the decision threshold; the PR curve and ROC curve show this. ROC-AUC can look good on imbalanced data where PR-AUC is more honest.",
          "Cross-validation must respect structure: time-series need forward-chaining (no shuffling); grouped data need group k-fold to avoid leakage.",
          "Regularisation: L1 drives weights to exactly zero (feature selection/sparsity); L2 shrinks them smoothly (no exact zeros).",
          "Ensembles: BAGGING (e.g. random forest) reduces variance; BOOSTING (e.g. XGBoost) reduces bias by sequential correction.",
          "'No free lunch': no single algorithm is best across all problems.",
          "Generative vs discriminative models: generative model P(x,y) (e.g. naive Bayes); discriminative model P(y|x) (e.g. logistic regression).",
        ],
      },
    ],
    flashcards: [
      { front: "Supervised vs unsupervised learning?", back: "Supervised uses labelled pairs; unsupervised finds structure in unlabelled data." },
      { front: "Overfitting?", back: "Great on training, poor on unseen data — memorised noise (high variance)." },
      { front: "Underfitting?", back: "Poor on both train and test — model too simple (high bias)." },
      { front: "Most direct fix for overfitting?", back: "Regularisation (L1/L2, dropout) + more data / early stopping." },
      { front: "Purpose of the validation set?", back: "Tune hyperparameters and select models without touching the test set." },
      { front: "Why is accuracy misleading on imbalanced data?", back: "A model predicting the majority class scores high accuracy but misses the minority — use precision/recall/F1." },
      { front: "Precision vs recall?", back: "Precision = correct among predicted positives; recall = caught among actual positives." },
      { front: "Reinforcement learning signal?", back: "Rewards/penalties from the environment; the agent learns by trial and error." },
      { front: "Parameters vs hyperparameters?", back: "Parameters are learned (weights); hyperparameters are set before training and tuned on validation." },
      { front: "What does gradient descent do?", back: "Adjusts weights to minimise the loss function; backpropagation computes the gradients." },
      { front: "What is an activation function for?", back: "Introduces non-linearity so networks can learn complex patterns (ReLU, sigmoid, tanh)." },
      { front: "What is an epoch?", back: "One full pass over the training dataset." },
      { front: "Good algorithm for tabular data?", back: "Gradient boosting (e.g. XGBoost) or random forests." },
      { front: "What does the learning rate control?", back: "Step size in gradient descent — too high diverges, too low is slow." },
      { front: "What is feature engineering?", back: "Creating/selecting informative input features — often decisive for classical ML." },
      { front: "AI vs ML vs deep learning?", back: "AI is the broad field; ML learns from data; deep learning uses deep neural nets (AI ⊃ ML ⊃ DL)." },
      { front: "What is symbolic (GOFAI) AI?", back: "Rule/logic/knowledge-based AI (expert systems, search) — not learned from data." },
      { front: "Narrow vs general AI?", back: "Narrow = one task (all current AI); general (AGI) = human-level across tasks (hypothetical)." },
      { front: "What is A* ?", back: "A heuristic search algorithm — part of classical (symbolic) AI, not ML." },
    ],
  },

  "genai-rag": {
    topic: "genai-rag",
    summary:
      "Generative AI and the technologies around large language models: the transformer architecture, tokens and embeddings, hallucination, Retrieval-Augmented Generation (RAG), fine-tuning vs prompting, vector databases, and agentic AI. This is the fastest-moving field area.",
    verifyAgainst: "'Attention Is All You Need' (Vaswani et al., 2017) for transformers; current vendor docs for RAG/agents.",
    concepts: [
      {
        heading: "AI security references (NIST AI 100-2, OWASP LLM 2025, ENISA)",
        points: [
          "NIST AI 100-2 (2025) adversarial-ML taxonomy: evasion (inference-time perturbation), poisoning (training-time, incl. backdoors), privacy attacks (membership inference, extraction), plus generative-AI attacks: direct prompt injection (the user) and indirect prompt injection (hostile content in retrieved or third-party data).",
          "OWASP Top 10 for LLM Applications 2025: LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM03 Supply Chain, LLM04 Data and Model Poisoning, LLM05 Improper Output Handling, LLM06 Excessive Agency, LLM07 System Prompt Leakage, LLM08 Vector and Embedding Weaknesses, LLM09 Misinformation, LLM10 Unbounded Consumption.",
          "ENISA frames AI cybersecurity in three layers: cybersecurity foundations, AI-specific measures, sector-specific practices.",
          "Controls: treat retrieved text as untrusted data, least-privilege tools, human approval gates for consequential actions, provenance and grounding of answers.",
          "Choosing a technique: prompting changes instructions; RAG adds fresh or private knowledge at query time; fine-tuning changes behaviour or format; agents add tool use and need approval gates.",
          "EU institutions follow the EDPS generative-AI orientations and Regulation (EU) 2018/1725.",
        ],
      },
      {
        heading: "Transformers & LLMs",
        points: [
          "The transformer (2017) is built on SELF-ATTENTION — each token attends to all others, capturing context.",
          "Replaced recurrence (RNN/LSTM) and convolution for sequence modelling; enables parallel training at scale.",
          "LLMs are large transformers trained to predict the next token over huge text corpora.",
          "TOKENS: text is split into tokens (sub-words). EMBEDDINGS: tokens/text mapped to vectors capturing meaning.",
        ],
      },
      {
        heading: "Hallucination",
        points: [
          "Hallucination = the model generates plausible-sounding but factually wrong or fabricated content.",
          "Cause: the model predicts likely text, not verified truth.",
          "Mitigations: RAG (ground in retrieved facts), citations, lower temperature, human review, guardrails.",
        ],
      },
      {
        heading: "Retrieval-Augmented Generation (RAG)",
        points: [
          "RAG retrieves relevant external documents and adds them to the model's context before generating.",
          "Grounds answers in a knowledge source → reduces hallucination, enables up-to-date/private data without retraining.",
          "Pipeline: embed documents → store in a VECTOR DATABASE → embed the query → retrieve nearest chunks → generate with them in context.",
        ],
      },
      {
        heading: "Adapting a model: fine-tuning vs prompting vs RAG",
        points: [
          "PROMPTING: change the input; no training. Cheapest, fastest.",
          "RAG: inject retrieved knowledge at inference; good for changing/private facts.",
          "FINE-TUNING: further-train on task data; changes the weights; best for style/format/behaviour, costlier.",
        ],
      },
      {
        heading: "Agentic AI",
        points: [
          "Agentic AI = systems that autonomously PLAN and EXECUTE multi-step tasks, often calling external TOOLS, toward a goal.",
          "Loop: plan → act (tool use) → observe result → adjust — unlike a single prompt→response.",
          "Tools: web search, code execution, APIs, databases, file I/O.",
        ],
      },
      {
        heading: "How LLMs generate (decoding)",
        points: [
          "The model outputs a probability distribution over the next token; decoding picks from it.",
          "TEMPERATURE: higher = more random/creative, lower = more deterministic/focused (0 ≈ greedy).",
          "top-k / top-p (nucleus) sampling: restrict choices to the most probable tokens.",
          "CONTEXT WINDOW: the max tokens (prompt + output) a model can attend to at once; exceeding it truncates/forgets.",
        ],
      },
      {
        heading: "Prompt engineering",
        points: [
          "ZERO-SHOT: just ask. FEW-SHOT: include worked examples in the prompt to steer format/behaviour.",
          "CHAIN-OF-THOUGHT: ask the model to reason step-by-step → better on multi-step problems.",
          "System prompt sets role/constraints; be specific, give context, specify output format.",
          "Grounding/guardrails reduce unsafe or off-task output.",
        ],
      },
      {
        heading: "Training stages of an LLM",
        points: [
          "PRE-TRAINING: self-supervised next-token prediction on massive corpora → base model.",
          "SUPERVISED FINE-TUNING (SFT): train on curated instruction→response pairs.",
          "RLHF (Reinforcement Learning from Human Feedback): align outputs to human preferences via a reward model.",
          "Result: an instruction-following, aligned assistant.",
        ],
      },
      {
        heading: "Multimodality & diffusion",
        points: [
          "Multimodal models handle more than text: images, audio, video (e.g. vision-language models).",
          "Image generation commonly uses DIFFUSION models: iteratively denoise random noise into an image, guided by a text prompt.",
          "Embeddings can be cross-modal (text and images in the same vector space).",
        ],
      },
      {
        heading: "Evaluating & limitations of GenAI",
        points: [
          "Risks: hallucination, bias from training data, prompt injection, data leakage, IP/copyright, cost/latency.",
          "PROMPT INJECTION: malicious input overrides intended instructions — a key GenAI security risk.",
          "Evaluation is hard: use benchmarks, human eval, and task-specific metrics; outputs are non-deterministic.",
          "Knowledge cutoff: a base model only 'knows' up to its training date → RAG/tools for current info.",
        ],
      },
      {
        heading: "AD8-level nuances & traps",
        points: [
          "RAG doesn't eliminate hallucination — the model can still misread or ignore retrieved context; retrieval quality (chunking, embedding, re-ranking) is decisive.",
          "Fine-tuning teaches STYLE/FORMAT/BEHAVIOUR, not reliably new FACTS; for changing facts prefer RAG. Confusing these is a classic trap.",
          "Context ≠ memory: LLMs are stateless between calls; 'memory' is re-feeding prior context within the window.",
          "Parameter-efficient fine-tuning (LoRA/adapters) tunes a small add-on, not all weights — cheaper, avoids catastrophic forgetting.",
          "Mixture-of-Experts (MoE): only a subset of parameters activate per token → large capacity at lower inference cost.",
          "Quantisation/distillation shrink models for cheaper inference, trading some accuracy.",
          "Direct Preference Optimisation (DPO) is an alternative to RLHF that skips the separate reward model.",
          "Embeddings power semantic search; similarity is usually cosine distance in vector space.",
        ],
      },
      {
        heading: "Model Context Protocol (MCP) and agentic AI (Annex II duty 1(h))",
        points: [
          "MCP is an open protocol that standardises how LLM applications connect to external tools and data sources. It was introduced by Anthropic in November 2024 and has since been adopted widely across vendors.",
          "Architecture: a host application runs MCP clients, each connected to an MCP server. Servers expose tools (actions the model may call), resources (data it may read) and prompts (reusable templates). Messages use JSON-RPC 2.0.",
          "Why it matters: one standard interface replaces a custom integration per tool and per model, which helps interoperability and integration of AI in existing systems.",
          "Agentic AI: an LLM-driven system that plans, calls tools, observes the results and repeats until a goal is met. More autonomy means more risk from wrong or injected instructions.",
          "Security controls: least-privilege access for each tool, human approval for consequential actions, treating tool output and retrieved text as untrusted data, logging every tool call, and vetting third-party servers (tool poisoning is a known attack).",
        ],
      },
    ],
    flashcards: [
      { front: "What is the Model Context Protocol (MCP)?", back: "An open standard for connecting LLM applications to external tools and data via MCP servers (JSON-RPC 2.0)." },
      { front: "What three things can an MCP server expose?", back: "Tools (actions), resources (data) and prompts (templates)." },
      { front: "What is agentic AI?", back: "An LLM-driven system that plans, calls tools, observes results and iterates toward a goal with limited human input." },
      { front: "Main risk of giving an agent tool access?", back: "Untrusted text (retrieved or from a tool) can carry injected instructions that trigger actions; use least privilege and human approval." },
      { front: "Core mechanism of the transformer?", back: "Self-attention ('Attention Is All You Need', 2017)." },
      { front: "What is hallucination?", back: "Plausible-sounding but factually wrong/fabricated model output." },
      { front: "What does RAG do?", back: "Retrieves relevant external documents and adds them to the context to ground the answer." },
      { front: "Why use RAG over fine-tuning for current facts?", back: "RAG injects up-to-date/private data at inference without retraining the model." },
      { front: "Tokens vs embeddings?", back: "Tokens are sub-word text units; embeddings are vectors capturing their meaning." },
      { front: "What is agentic AI?", back: "Systems that autonomously plan and execute multi-step tasks, calling external tools toward a goal." },
      { front: "Where are document vectors stored for RAG?", back: "A vector database (for nearest-neighbour similarity search)." },
      { front: "Prompting vs fine-tuning?", back: "Prompting changes the input (no training); fine-tuning further-trains and changes the weights." },
      { front: "What does temperature control?", back: "Randomness of generation — high = creative/varied, low = focused/deterministic." },
      { front: "What is the context window?", back: "The max tokens (prompt + output) the model can attend to at once." },
      { front: "Zero-shot vs few-shot prompting?", back: "Zero-shot just asks; few-shot includes worked examples to steer the model." },
      { front: "What is chain-of-thought prompting?", back: "Asking the model to reason step-by-step, improving multi-step problem solving." },
      { front: "What is RLHF?", back: "Reinforcement Learning from Human Feedback — aligns outputs to human preferences via a reward model." },
      { front: "What is prompt injection?", back: "Malicious input that overrides the intended instructions — a key GenAI security risk." },
      { front: "How are AI images typically generated?", back: "Diffusion models — iteratively denoise random noise into an image guided by a text prompt." },
      { front: "What are the three LLM training stages?", back: "Pre-training → supervised fine-tuning (SFT) → RLHF." },
    ],
  },

  mlops: {
    topic: "mlops",
    summary:
      "MLOps applies DevOps discipline to machine learning: getting models reliably into production and keeping them healthy. Key ideas: the model lifecycle, CI/CD for models, the model registry, monitoring, data/concept drift and retraining, and data governance.",
    verifyAgainst: "Google's 'MLOps: Continuous delivery and automation pipelines in ML' and standard MLOps references.",
    concepts: [
      {
        heading: "Audit artefacts, standards and data governance",
        points: [
          "High-risk audit artefacts: Art. 12 automatic logs, Art. 19 log retention (at least six months), Art. 17 quality management system, Art. 72 post-market monitoring plan, Art. 73 serious-incident reporting.",
          "NIST SP 800-218A: secure software development practices for generative AI and dual-use foundation models (an SSDF community profile). NIST SP 800-145 defines cloud computing; SP 800-144 covers public-cloud security and the shared-responsibility split between provider and customer.",
          "AI Act Art. 10: training, validation and testing data relevant, sufficiently representative and, to the best extent possible, free of errors and complete.",
          "Data Act (Reg. 2023/2854): access to data generated by connected products and related services. Data Governance Act (Reg. 2022/868): re-use of protected public-sector data, data intermediaries, data altruism. Neither replaces the GDPR.",
        ],
      },
      {
        heading: "The model lifecycle",
        points: [
          "Data collection → preparation → training → evaluation → deployment → monitoring → retraining.",
          "It is a LOOP, not a one-off: production models degrade and must be maintained.",
        ],
      },
      {
        heading: "Model drift",
        points: [
          "DRIFT = model performance degrades as real-world data diverges from training data.",
          "DATA (covariate) drift: input distribution changes. CONCEPT drift: the input→output relationship changes.",
          "Mitigation: continuous MONITORING + automated RETRAINING triggers.",
        ],
      },
      {
        heading: "Core MLOps components",
        points: [
          "MODEL REGISTRY: versioned store of trained model artefacts + metadata/lineage.",
          "CI/CD for ML: automated testing, validation and deployment of models and pipelines.",
          "Feature store: consistent, reusable feature definitions across training and serving.",
          "Monitoring: track accuracy, latency, drift, data quality in production.",
        ],
      },
      {
        heading: "Governance",
        points: [
          "Reproducibility: version data, code AND models together.",
          "Lineage/audit: know which data+code produced which model (important under the AI Act).",
          "Data pipelines must be reliable and governed (quality, access, privacy).",
        ],
      },
      {
        heading: "Deployment patterns",
        points: [
          "Batch (offline) vs online/real-time serving; edge deployment for low latency.",
          "SHADOW deployment: run the new model alongside, compare, no live impact.",
          "CANARY / blue-green: roll out to a small % first, then expand if healthy.",
          "A/B testing: compare models on live traffic by metric.",
          "Rollback plan is essential if a new model underperforms.",
        ],
      },
      {
        heading: "MLOps maturity & automation",
        points: [
          "Level 0: manual, script-driven. Level 1: automated training pipeline (continuous training). Level 2: full CI/CD/CT automation.",
          "CT = Continuous Training: retrain automatically on new data or on drift signals.",
          "Pipelines orchestrate data validation → training → evaluation → deployment.",
        ],
      },
      {
        heading: "What to monitor in production",
        points: [
          "Model quality: accuracy/metrics vs ground truth (when labels arrive).",
          "Data quality & schema: nulls, ranges, unexpected categories.",
          "Drift: input distribution + prediction distribution.",
          "Operational: latency, throughput, errors, cost, resource use.",
        ],
      },
      {
        heading: "AD8-level nuances & traps",
        points: [
          "Ground-truth LAG: you often can't measure accuracy immediately (labels arrive late) → monitor PROXY signals (input/prediction drift) meanwhile.",
          "Training-serving SKEW: features computed differently in training vs serving → silent degradation; a feature store mitigates this.",
          "Drift ≠ degraded performance automatically — detect drift, then verify impact before retraining (avoid needless retrains).",
          "Reproducibility needs environment pinning (containers) + data/code/model versioning + seed control.",
          "Governance under the AI Act: high-risk systems need logging, traceability and post-market monitoring — MLOps is how you comply operationally.",
          "Model cards & datasheets document intended use, limitations, and training data — part of responsible deployment.",
          "CI/CD for ML adds DATA and MODEL validation stages that classic software CI/CD lacks.",
        ],
      },
      {
        heading: "Data preparation, quality and testing AI systems (Annex II duties 1(c), 1(d))",
        points: [
          "Data pipeline stages: ingest, validate, clean, transform, version, then feed training and serving. The same transformations must run at training and serving time, or training-serving skew appears.",
          "Data quality checks: schema and type validation, missing values, duplicates, range and distribution checks, label quality, and leakage checks (no future or target information in features).",
          "Governance and lineage: record where data came from, who changed it, and which dataset version trained which model. This supports audit and reproducibility.",
          "Security and robustness: access control and encryption of training data, protection against data poisoning, and testing against noisy or adversarial inputs.",
          "Testing and QA: unit tests for pipeline code, data tests, model evaluation on a held-out set and on key slices, regression tests against the current model, then staged rollout (shadow, canary) with monitoring.",
        ],
      },
    ],
    flashcards: [
      { front: "What is training-serving skew?", back: "A difference between how features are computed in training and in production, which degrades live performance." },
      { front: "What is data lineage?", back: "A record of data origin and transformations, linking each model to the exact dataset version that trained it." },
      { front: "What is data poisoning?", back: "Corrupting training data so the model learns wrong or malicious behaviour." },
      { front: "Shadow vs canary deployment?", back: "Shadow: the new model sees live traffic but its output is not used. Canary: it serves a small share of real traffic." },
      { front: "What is model drift?", back: "Performance degradation as live data diverges from the training data." },
      { front: "Data drift vs concept drift?", back: "Data drift = input distribution changes; concept drift = the input→output relationship changes." },
      { front: "Most direct fix for drift?", back: "Continuous monitoring + automated retraining triggers." },
      { front: "What is a model registry?", back: "A versioned store of trained model artefacts and their metadata/lineage." },
      { front: "Why is the ML lifecycle a loop?", back: "Production models degrade over time and must be monitored and retrained." },
      { front: "What does a feature store give you?", back: "Consistent, reusable feature definitions shared between training and serving." },
      { front: "What is a canary deployment?", back: "Roll a new model out to a small % of traffic first, then expand if healthy." },
      { front: "What is shadow deployment?", back: "Run the new model alongside the live one to compare, with no impact on users." },
      { front: "What is Continuous Training (CT)?", back: "Automatically retraining the model on new data or when drift is detected." },
      { front: "Why version data, code AND model together?", back: "Reproducibility and lineage/audit — know exactly what produced a given model." },
    ],
  },

  "trustworthy-ai": {
    topic: "trustworthy-ai",
    summary:
      "Trustworthy AI covers the ethical and robustness requirements for responsible AI: the EU's seven key requirements, explainability (XAI), fairness/bias, robustness, human oversight, and the GDPR Article 22 link on automated decisions.",
    verifyAgainst: "EU High-Level Expert Group 'Ethics Guidelines for Trustworthy AI' (2019); GDPR Article 22.",
    concepts: [
      {
        heading: "The seven requirements (EU Ethics Guidelines)",
        points: [
          "1. Human agency and oversight.",
          "2. Technical robustness and safety.",
          "3. Privacy and data governance.",
          "4. Transparency.",
          "5. Diversity, non-discrimination and fairness.",
          "6. Societal and environmental well-being.",
          "7. Accountability.",
        ],
      },
      {
        heading: "Structure of the Ethics Guidelines (do not mix the counts)",
        points: [
          "THREE components: lawful, ethical, robust.",
          "FOUR ethical principles: respect for human autonomy, prevention of harm, fairness, explicability.",
          "SEVEN key requirements (listed above) — these are requirements, not principles.",
          "ALTAI (2020) is the self-assessment list built on the seven requirements.",
        ],
      },
      {
        heading: "Personal data in AI for EU institutions",
        points: [
          "EU institutions, bodies, offices and agencies are bound by Regulation (EU) 2018/1725, supervised by the EDPS — not the GDPR. Lawful grounds are Art. 5(1)(a)-(e) only, with no legitimate-interest ground; Art. 24 mirrors GDPR Art. 22 on solely automated decisions.",
          "EDPB Opinion 28/2024: whether an AI model is anonymous is assessed case by case; for GDPR controllers, legitimate interest is a three-step test (legitimate interest, necessity, balancing).",
          "Bias detection with special-category data: AI Act Art. 4a (not the deleted Art. 10(5)).",
          "Risk-management frameworks: NIST AI RMF 1.0 (Govern, Map, Measure, Manage); NIST AI 600-1 is the voluntary generative-AI profile; NIST SP 1270 names systemic, computational/statistical and human-cognitive bias.",
        ],
      },
      {
        heading: "Explainability (XAI)",
        points: [
          "XAI = the ability to give human-understandable reasons for a model's outputs.",
          "Matters for trust, debugging, legal compliance, and contesting decisions.",
          "Techniques: feature importance, SHAP, LIME, attention visualisation, interpretable-by-design models.",
        ],
      },
      {
        heading: "Fairness & bias",
        points: [
          "Bias can enter via training data, labels, features, or deployment context.",
          "Fairness is multi-definitional (demographic parity, equal opportunity, etc.) — definitions can conflict.",
          "Mitigation: representative data, bias audits, fairness constraints, monitoring outcomes by group.",
        ],
      },
      {
        heading: "GDPR Article 22",
        points: [
          "Right not to be subject to a decision based SOLELY on automated processing that produces legal or similarly significant effects — with safeguards and exceptions.",
          "Links to transparency and the right to human intervention/contestation.",
        ],
      },
      {
        heading: "Privacy-preserving techniques",
        points: [
          "DIFFERENTIAL PRIVACY: add calibrated noise so individuals can't be re-identified from outputs.",
          "FEDERATED LEARNING: train across decentralised data without moving raw data to a central server.",
          "Anonymisation/pseudonymisation; data minimisation (collect only what's needed).",
          "Links to GDPR principles: lawfulness, purpose limitation, minimisation, storage limitation.",
        ],
      },
      {
        heading: "Robustness & security threats",
        points: [
          "ADVERSARIAL EXAMPLES: inputs perturbed to fool a model (e.g. misclassify an image).",
          "DATA POISONING: corrupting training data to implant bad behaviour.",
          "MODEL INVERSION / membership inference: extracting training data or detecting if a record was used.",
          "MODEL STEALING: replicating a model via its API. Mitigate with robustness testing, monitoring, access controls.",
        ],
      },
      {
        heading: "Fairness metrics (be able to distinguish)",
        points: [
          "Demographic/statistical parity: equal positive rates across groups.",
          "Equal opportunity: equal true-positive rates across groups.",
          "Equalised odds: equal TPR and FPR across groups.",
          "Impossibility: several fairness criteria can't all hold at once (except in trivial cases) — a design choice is required.",
        ],
      },
      {
        heading: "Accountability & oversight in practice",
        points: [
          "Human-in-the-loop (approves each decision) vs human-on-the-loop (monitors) vs human-in-command (overall control).",
          "Audits, documentation (model cards, datasheets), and clear responsibility lines.",
          "Redress: affected people can contest and seek a remedy.",
        ],
      },
      {
        heading: "AD8-level nuances & traps",
        points: [
          "Transparency ≠ explainability: transparency is disclosing that/how AI is used; explainability is giving reasons for a specific output.",
          "Accuracy–fairness and accuracy–privacy TENSIONS: differential privacy noise can reduce accuracy; fairness constraints can too — these are design trade-offs, not free wins.",
          "'Automation bias': humans over-trust automated outputs — so nominal human oversight may not be meaningful oversight.",
          "Bias mitigation acts at three stages: PRE-processing (fix the data), IN-processing (constrain training), POST-processing (adjust outputs).",
          "Global vs local explanations: global = overall model behaviour; local (LIME/SHAP) = why THIS prediction.",
          "Proxy discrimination: a model can discriminate via correlated features (e.g. postcode ~ ethnicity) even without the protected attribute.",
          "Trustworthy AI = the EU HLEG framework; it predates and informs the AI Act but is itself non-binding guidance.",
        ],
      },
      {
        heading: "Traceability, auditability and reproducibility (Annex II duty 2(d))",
        points: [
          "Traceability: being able to follow a result back to its inputs, model version, data version and parameters. Supported by logs (AI Act Article 12) and documentation (Article 11).",
          "Auditability: an independent party can inspect the system, its documentation and its logs and check them against requirements.",
          "Reproducibility: the same code, data, configuration and random seeds give the same result. Needs versioned data and code, pinned dependencies and recorded seeds. Some hardware and parallel operations can still cause small non-determinism.",
          "Explainability is distinct: it is about why a given output was produced, while traceability is about what produced it. Results used as evidence or in decisions need both.",
        ],
      },
    ],
    flashcards: [
      { front: "Traceability vs explainability?", back: "Traceability: what produced the output (inputs, model and data versions). Explainability: why the model produced it." },
      { front: "What does reproducibility require?", back: "Versioned code and data, pinned dependencies, recorded configuration and random seeds." },
      { front: "What is explainability (XAI)?", back: "Giving human-understandable reasons for a model's outputs." },
      { front: "Name a pillar of EU Trustworthy AI.", back: "Human agency and oversight (one of the 7 requirements)." },
      { front: "How many requirements in the EU Trustworthy AI guidelines?", back: "Seven." },
      { front: "What does GDPR Article 22 protect?", back: "The right not to be subject to a decision based solely on automated processing with legal/significant effect (with safeguards)." },
      { front: "Where can bias enter an ML system?", back: "Training data, labels, feature choice, or deployment context." },
      { front: "Name two XAI techniques.", back: "SHAP and LIME (also feature importance, attention visualisation)." },
      { front: "What is differential privacy?", back: "Adding calibrated noise so individuals can't be re-identified from a model's outputs." },
      { front: "What is federated learning?", back: "Training across decentralised data without moving raw data to a central server." },
      { front: "What is an adversarial example?", back: "An input perturbed to fool a model into a wrong output." },
      { front: "What is data poisoning?", back: "Corrupting training data to implant malicious behaviour in the model." },
      { front: "Human-in-the-loop vs on-the-loop?", back: "In-the-loop approves each decision; on-the-loop monitors and can intervene." },
      { front: "Why can't all fairness metrics hold at once?", back: "Impossibility results — criteria like parity and equalised odds conflict except in trivial cases." },
    ],
  },

  policy: {
    topic: "policy",
    summary:
      "EU AI policy and governance: why the EU regulates AI via a single harmonised Regulation, the GPAI ecosystem, the role of the AI Office, and AI policy in the EU-institutional context. This topic is about the 'why' and the institutions, not the technical details.",
    verifyAgainst: "The AI Act recitals (rationale) and EU institutional sources on digital policy.",
    concepts: [
      {
        heading: "2024-2025 EU AI policy documents",
        points: [
          "EuroHPC Regulation (EU) 2024/1732 enabled AI Factories.",
          "AI Continent Action Plan, COM(2025) 165: AI Factories, AI Gigafactories, InvestAI.",
          "Apply AI Strategy, COM(2025) 723: 'AI first' policy for uptake in public and private sectors.",
          "AI-in-Science Strategy, COM(2025) 724: RAISE (Resource for AI Science in Europe).",
          "Interoperable Europe Act, Regulation (EU) 2024/903: cross-border interoperability of public services.",
          "Product liability: Directive (EU) 2024/2853 applies to products placed on the market after 9 December 2026. Software is a product (Art. 4); free/open-source software supplied outside a commercial activity is excluded (Art. 2(2)); a party that substantially modifies a product is treated as its manufacturer (Art. 8); the development-risk defence is Art. 11(1)(e) with Member State derogations in Art. 18; limitation 3 years from awareness (Art. 16); expiry 10 years, or 25 years for latent personal injury (Art. 17).",
        ],
      },
      {
        heading: "Why a Regulation (not national rules)",
        points: [
          "A REGULATION applies directly and uniformly across all Member States — no transposition needed.",
          "Rationale: a harmonised single market with consistent rules; avoid fragmentation that would burden business and weaken rights protection.",
          "Legal basis: internal-market harmonisation.",
        ],
      },
      {
        heading: "Key bodies",
        points: [
          "European AI Office (within the Commission): oversees GPAI, coordinates consistent application, supports enforcement.",
          "European Artificial Intelligence Board: Member State coordination.",
          "Scientific panel of independent experts; advisory forum of stakeholders.",
          "National competent authorities: market surveillance + enforcement nationally.",
        ],
      },
      {
        heading: "Policy aims & context",
        points: [
          "Balance innovation with fundamental-rights protection and safety ('human-centric, trustworthy AI').",
          "Regulatory sandboxes to support innovation, especially for SMEs/start-ups.",
          "Part of the wider EU digital strategy (alongside GDPR, Digital Services Act, Digital Markets Act, Data Act).",
          "The 'Brussels effect': EU rules often become de facto global standards.",
        ],
      },
      {
        heading: "The EU institutions (who does what)",
        points: [
          "European COMMISSION: proposes legislation, enforces, hosts the AI Office. The EU executive.",
          "European PARLIAMENT: co-legislator, directly elected.",
          "COUNCIL of the EU: co-legislator, represents member-state governments.",
          "Ordinary legislative procedure: Commission proposes; Parliament + Council co-decide.",
          "Court of Justice of the EU (CJEU): interprets EU law.",
        ],
      },
      {
        heading: "Legal instruments",
        points: [
          "REGULATION: binding, directly applicable in all MS, no transposition (the AI Act, GDPR).",
          "DIRECTIVE: binding as to the result; MS transpose into national law (e.g. Product Liability Directive (EU) 2024/2853).",
          "DECISION: binding on those addressed. Recommendations/opinions: non-binding ('soft law').",
          "Standards (CEN/CENELEC): harmonised technical standards give a presumption of conformity.",
        ],
      },
      {
        heading: "Related EU digital rulebook",
        points: [
          "GDPR — personal data protection.",
          "Digital Services Act (DSA) — online platforms, illegal content, transparency.",
          "Digital Markets Act (DMA) — gatekeeper platforms, fair competition.",
          "Data Act & Data Governance Act — data sharing/reuse.",
          "Together with the AI Act, these form the EU's human-centric digital framework.",
        ],
      },
      {
        heading: "AI strategy milestones",
        points: [
          "2018: Commission AI strategy + Coordinated Plan on AI.",
          "2019: High-Level Expert Group Ethics Guidelines (7 requirements).",
          "2020: White Paper on AI.",
          "2021: AI Act proposed. 2024: AI Act adopted (Reg. 2024/1689).",
          "Goal framing: 'excellence and trust' in AI.",
        ],
      },
      {
        heading: "AD8-level nuances & traps",
        points: [
          "Legal basis matters: the AI Act rests on Art. 114 TFEU (internal market harmonisation), which shapes its product-safety design — not primarily a fundamental-rights legal base.",
          "Trilogue: the informal three-way negotiation (Parliament, Council, Commission) that reaches agreement within the ordinary legislative procedure.",
          "Subsidiarity & proportionality: EU acts only where EU-level action adds value, and no more than necessary — a standard justification test.",
          "A Regulation was chosen over a Directive precisely to avoid 27 divergent national transpositions fragmenting the single market.",
          "'Risk-based + horizontal': the Act regulates AI across all sectors by risk, rather than sector-by-sector — a deliberate design choice.",
          "Soft-law tools (Codes of Practice, Ethics Guidelines) bridge gaps before binding standards exist.",
          "Global context: contrast the EU's comprehensive statutory approach with the more sectoral/voluntary approaches elsewhere (the 'Brussels effect' exports EU norms).",
        ],
      },
      {
        heading: "Evaluating models, procurement and the notice's policy duties (Annex II duties 2(b), 2(e), 3)",
        points: [
          "Benchmarks measure capability on fixed tasks. Known limits: test-set contamination (the benchmark leaked into training data), saturation (top models all score near the maximum), and Goodhart's law (optimising the score stops it measuring the real goal).",
          "Capability and risk evaluations go beyond benchmarks: red-teaming, adversarial testing, and domain-specific risk tests. For GPAI with systemic risk, the AI Act requires model evaluation including adversarial testing.",
          "AI procurement: contracts should require compliance with the AI Act, access to documentation and logs, information about training data and limitations, audit rights, incident notification, and clear data and IP terms. Public buyers can use model contractual clauses for AI procurement; verify the current version on the Commission's site.",
          "Policy advice (duty 3): explain the interaction of AI technology with policy domains, follow global trends and the general-purpose AI ecosystem, assess public and private AI strategies, and make sure policy decisions are technically sound.",
        ],
      },
    ],
    flashcards: [
      { front: "What is benchmark contamination?", back: "When benchmark test data appears in a model's training data, inflating its score." },
      { front: "Why is a benchmark score not enough to judge risk?", back: "It measures fixed tasks; risk needs red-teaming, adversarial and domain-specific evaluation." },
      { front: "Name three things an AI procurement contract should secure.", back: "AI Act compliance, access to documentation and logs, audit rights (also incident notification and data/IP terms)." },
      { front: "Why regulate AI by a Regulation rather than per Member State?", back: "To harmonise the single market with directly-applicable, consistent rules and avoid fragmentation." },
      { front: "What does the European AI Office do?", back: "Oversees GPAI models and coordinates consistent application of the AI Act across the EU." },
      { front: "What are regulatory sandboxes for?", back: "Controlled environments to support AI innovation, especially for SMEs/start-ups." },
      { front: "What is the 'Brussels effect'?", back: "EU regulations tending to become de facto global standards." },
      { front: "Name two other EU digital laws alongside the AI Act.", back: "GDPR, Digital Services Act, Digital Markets Act, Data Act (any two)." },
      { front: "Regulation vs Directive — key difference?", back: "A Regulation applies directly/uniformly; a Directive must be transposed into national law." },
      { front: "The three EU co-legislating / executive bodies?", back: "Commission (proposes/enforces), Parliament + Council (co-legislate)." },
      { front: "What does the CJEU do?", back: "Interprets EU law and ensures it's applied uniformly." },
      { front: "What do harmonised standards (CEN/CENELEC) provide?", back: "A presumption of conformity with the legal requirements." },
      { front: "Which guidelines defined the 7 Trustworthy-AI requirements?", back: "The High-Level Expert Group Ethics Guidelines (2019)." },
      { front: "EU AI policy slogan/framing?", back: "'Excellence and trust' — a human-centric approach to AI." },
    ],
  },
};
