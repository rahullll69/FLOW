export interface SubjectFile {
  id: string;
  name: string;
  type: 'pyq' | 'notes' | 'syllabus' | 'analytics';
  branch: string;
  semester: string;
  units: number;
  questionsCount: string;
  importanceScore: string;
  repeatYears: string;
  summary: string;
}

export interface StudioModePreset {
  id: string;
  label: string;
  prompt: string;
  answerTitle: string;
  keyPoints: string[];
  examTip: string;
  citations: string[];
}

export interface UseCaseCard {
  id: string;
  title: string;
  description: string;
  image: string;
  moduleTag: string;
  details: string;
  highlights: string[];
}

export interface UpdateArticle {
  id: string;
  category: string;
  date: string;
  title: string;
  image: string;
  summary: string;
  body: string[];
  metrics: { label: string; value: string }[];
}

export interface PracticeQuestion {
  id: string;
  subject: string;
  unit: string;
  source: 'PYQ · UTU 2023' | 'PYQ · UTU 2021' | 'AI · Notes Grounded';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  citation: string;
}

export const IMAGES = {
  hero: '/src/assets/images/flow_hero_study.jpg',
  collageProcessing: '/src/assets/images/usecase_pyq_analysis.jpg',
  collagePrism: '/src/assets/images/collage_exam_forecast.jpg',
  collageAudio: '/src/assets/images/collage_mock_protocol.jpg',
  collageVoice: '/src/assets/images/usecase_revision_notes.jpg',
  collageHorizon: '/src/assets/images/collage_study_group.jpg',
  avatarFounder: '/src/assets/images/avatar_student_himani.jpg',
  usecaseBriefs: '/src/assets/images/usecase_pyq_analysis.jpg',
  usecaseSocial: '/src/assets/images/collage_study_group.jpg',
  usecaseDecks: '/src/assets/images/usecase_revision_notes.jpg',
  usecaseVoice: '/src/assets/images/collage_mock_protocol.jpg',
  updateAnalytics: '/src/assets/images/collage_exam_forecast.jpg',
  updateArchitecture: '/src/assets/images/collage_mock_protocol.jpg',
  updateCommunity: '/src/assets/images/update_campus_community.jpg',
};

export const UTU_TRUST_ITEMS = [
  'B.Tech CSE',
  'Operating Systems',
  'DBMS',
  'Computer Networks',
  'Data Structures',
  'Compiler Design',
  'B.Tech ECE',
  'UTU Sem 1–8',
];

export const SUBJECT_FILES: SubjectFile[] = [
  {
    id: 'os-pyq',
    name: 'CS501_Operating_Systems_PYQ',
    type: 'pyq',
    branch: 'CSE',
    semester: 'Sem 5',
    units: 5,
    questionsCount: '48 clustered Qs',
    importanceScore: '0.91 high-chance',
    repeatYears: '2019, 2021, 2023, 2024',
    summary: 'Extracted via PyMuPDF + Tesseract OCR fallback, clustered at >0.85 cosine similarity.',
  },
  {
    id: 'dbms-notes',
    name: 'CS502_DBMS_Normalized_Notes',
    type: 'notes',
    branch: 'CSE',
    semester: 'Sem 5',
    units: 5,
    questionsCount: '142 vector chunks',
    importanceScore: '0.86 must-do',
    repeatYears: '2020, 2022, 2023',
    summary: '500–800 token chunks with 100 overlap indexed in Supabase pgvector for RAG citations.',
  },
  {
    id: 'cn-pyq',
    name: 'CS503_Computer_Networks_Bank',
    type: 'pyq',
    branch: 'CSE',
    semester: 'Sem 5',
    units: 5,
    questionsCount: '62 clustered Qs',
    importanceScore: '0.84 high-chance',
    repeatYears: '2018, 2021, 2023',
    summary: 'Structured into Section A (2-mark), Section B (5-mark), and Section C (10-mark) pools.',
  },
  {
    id: 'ml-readiness',
    name: 'G5_Readiness_And_Weak_Topics',
    type: 'analytics',
    branch: 'CSE-5-A',
    semester: 'Sem 5',
    units: 5,
    questionsCount: '82 / 100 readiness',
    importanceScore: 'Top 3 weak units flagged',
    repeatYears: 'Live attempt telemetry',
    summary: 'G1 Importance Predictor + G5 Readiness Predictor ranking what to practice tonight.',
  },
];

export const STUDIO_PRESETS: StudioModePreset[] = [
  {
    id: '10-mark',
    label: '10-Mark Answer',
    prompt: "Explain Banker's Algorithm for deadlock avoidance with safety sequence steps for CS501 Unit 3.",
    answerTitle: "Banker's Algorithm — Deadlock Avoidance (10-Mark Structured Response)",
    keyPoints: [
      'Data Structures: Available[m], Max[n][m], Allocation[n][m], and Need[n][m] = Max - Allocation.',
      'Safety Algorithm: Initialize Work = Available and Finish[i] = false; find process i where Finish[i] == false and Need[i] <= Work.',
      'Resource-Request Check: Verify Request[i] <= Need[i] and Request[i] <= Available; simulate allocation and test safety before committing.',
    ],
    examTip: 'Draw the Allocation / Max / Need matrix first — UTU Section C rubrics award 3 marks for the step-by-step safety trace.',
    citations: ['CS501_Unit3_Notes.pdf, p. 14', 'UTU_2023_PYQ.pdf, Sec C Q4(b)'],
  },
  {
    id: '2-mark',
    label: '2-Mark Answer',
    prompt: 'Define Belady’s Anomaly and identify which page replacement algorithm exhibits it.',
    answerTitle: 'Belady’s Anomaly (2-Mark Concise Definition)',
    keyPoints: [
      'Belady’s Anomaly occurs when increasing the number of page frames allocated to a process paradoxically increases the total number of page faults.',
      'Observed in FIFO (First-In, First-Out) page replacement; stack algorithms like LRU and Optimal are immune.',
    ],
    examTip: 'Keep Section A answers under 45 words and always name FIFO explicitly.',
    citations: ['CS501_Unit4_Memory.pdf, p. 6', 'UTU_2021_PYQ.pdf, Sec A Q1(d)'],
  },
  {
    id: 'cheat-sheet',
    label: 'Cheat Sheet',
    prompt: 'Generate a last-night revision cheat sheet for DBMS Normalization (1NF to BCNF).',
    answerTitle: 'DBMS Normalization — Last-Night Cheat Sheet',
    keyPoints: [
      '1NF: Atomic attribute values only; no repeating groups or multi-valued cells.',
      '2NF: In 1NF + no partial dependency (non-prime attribute dependent on part of candidate key).',
      '3NF: In 2NF + no transitive dependency (X -> Y where X is superkey or Y is prime).',
      'BCNF: Every non-trivial functional dependency X -> Y must have X as a superkey.',
    ],
    examTip: 'Repeated in 2019, 2021, and 2023 Section B/C. Practice lossless-join decomposition proof.',
    citations: ['CS502_Unit3_DBMS.pdf, p. 22', 'UTU_2022_PYQ.pdf, Sec B Q3(a)'],
  },
];

export const USE_CASE_TABS: ('PYQ Engine' | 'AI Tutor' | 'Mock Tests' | 'Community')[] = [
  'PYQ Engine',
  'AI Tutor',
  'Mock Tests',
  'Community',
];

export const USE_CASES_BY_TAB: Record<
  'PYQ Engine' | 'AI Tutor' | 'Mock Tests' | 'Community',
  UseCaseCard[]
> = {
  'PYQ Engine': [
    {
      id: 'pyq-top10',
      title: 'Top 10 Expected Questions',
      description: 'Ranked by frequency, marks weight, recency, and our G1 importance model.',
      image: IMAGES.usecaseBriefs,
      moduleTag: 'Module B · G1 Importance Predictor',
      details:
        'FLOW computes importance = 0.5*freq_norm + 0.3*marks_weight + 0.2*recency_weight as a baseline, then runs our time-split gradient-boosted G1 model trained on historical UTU papers.',
      highlights: ['Precision@10 benchmarked against baseline', 'Year appearance tags (e.g. 2019, 2021, 2023)', 'High / Medium / Low probability labels'],
    },
    {
      id: 'pyq-clustering',
      title: 'Repeated Question Clusters',
      description: 'Groups reworded UTU exam questions across years using >0.85 cosine similarity.',
      image: IMAGES.usecaseSocial,
      moduleTag: 'Module B & G3 · Duplicate Detector',
      details:
        'Questions phrased slightly differently across 2018–2024 papers are embedded with Gemini embeddings and clustered by our G3 duplicate detector so you revise the concept once.',
      highlights: ['Automatic Sec A / B / C tagging', 'Canonical question phrasing', 'Historical marks total per cluster'],
    },
    {
      id: 'pyq-unit-map',
      title: 'Must-Do vs Safe-to-Skip',
      description: 'G2 topic classifier maps every past question directly to your UTU syllabus units.',
      image: IMAGES.usecaseDecks,
      moduleTag: 'Module G2 · Unit Classifier',
      details:
        'Sentence embeddings paired with a logistic regression head map each extracted PYQ to Unit 1–5. Low-confidence predictions (<0.6) are queued for verification.',
      highlights: ['Macro-F1 evaluated per subject', 'Unit-wise marks weightage', 'Zero wasted revision hours'],
    },
    {
      id: 'pyq-ocr',
      title: 'Scanned Paper OCR Pipeline',
      description: 'Extracts clean text from scanned UTU PDFs using PyMuPDF and Tesseract OCR.',
      image: IMAGES.usecaseVoice,
      moduleTag: 'Module A · Content Ingestion',
      details:
        'Upload scanned PDFs or phone photos of past papers. PyMuPDF parses digital layers first; scanned pages automatically trigger Tesseract OCR and structured JSON extraction.',
      highlights: ['Merges linked (a)(b)(c) sub-parts', 'Preserves page & section metadata', 'Stored in Supabase pgvector'],
    },
  ],
  'AI Tutor': [
    {
      id: 'tutor-10mark',
      title: '10-Mark & 2-Mark Modes',
      description: 'Generates exam-ready structured answers tailored to UTU marking schemes.',
      image: IMAGES.usecaseBriefs,
      moduleTag: 'Module C · Grounded RAG',
      details:
        'Switch answer depth instantly between 2-mark definitions, 5-mark summaries, and 10-mark derivations formatted with intro, bullet points, and exam tips.',
      highlights: ['Strictly filtered by subject & unit', 'Explicit exam writing tips', 'Zero outside hallucinations'],
    },
    {
      id: 'tutor-citations',
      title: 'Verified Source Chips',
      description: 'Every explanation cites the exact uploaded PDF and page number.',
      image: IMAGES.usecaseSocial,
      moduleTag: 'Module C · Strict Grounding',
      details:
        'If retrieval confidence from your subject corpus is low, FLOW refuses to guess and replies that the topic is not covered in the uploaded material.',
      highlights: ['Clickable [file, page] citations', 'Grounded in teacher & topper notes', 'Audit-ready source previews'],
    },
    {
      id: 'tutor-cheatsheet',
      title: 'Last-Night Cheat Sheets',
      description: 'Condenses 200 pages of scattered drives into crisp formula and revision sheets.',
      image: IMAGES.usecaseDecks,
      moduleTag: 'Module C · Revision Synthesis',
      details:
        'Combine your highest-importance PYQ clusters with uploaded unit PDFs to generate rapid-fire formulas, theorems, and definitions for night-before revision.',
      highlights: ['Unit-by-unit formula digest', 'Highlights repeated definitions', 'Exportable study checklists'],
    },
    {
      id: 'tutor-doubts',
      title: 'Ask FLOW in Threads',
      description: 'Instant cited replies inside your branch and section doubt channels.',
      image: IMAGES.usecaseVoice,
      moduleTag: 'Module F · Community AI Assist',
      details:
        'When a classmate posts a doubt in CSE-5-A, tapping Ask FLOW drafts a cited explanation from the shared syllabus corpus that peers can verify or upvote.',
      highlights: ['Peer upvote verification', 'Linked directly to shared notes', 'Saves repeated questions in group chat'],
    },
  ],
  'Mock Tests': [
    {
      id: 'test-utu-pattern',
      title: 'UTU Pattern Mock Exams',
      description: 'Timed Sections A, B, and C replicating real UTU university paper structure.',
      image: IMAGES.usecaseBriefs,
      moduleTag: 'Module D · Exam Protocol',
      details:
        'First attempt is strictly scored for the leaderboard; retakes remain unscored for practice. Real PYQs are prioritized first, with AI-generated questions filling syllabus gaps.',
      highlights: ['Optional -25% negative marking', 'Shuffled questions & options', 'Resumable server timer'],
    },
    {
      id: 'test-daily',
      title: 'Daily 5-Question Challenge',
      description: 'Same 5 questions for everyone every day to build streaks and earn XP.',
      image: IMAGES.usecaseSocial,
      moduleTag: 'Module D & E · Daily Streak',
      details:
        '10-minute daily sprint across your active semester subjects. Completing it awards 20 XP plus up to 30 accuracy bonus XP and extends your streak.',
      highlights: ['1 attempt per day', '+5 XP per streak day', 'Drives section-wide competition'],
    },
    {
      id: 'test-protocol',
      title: 'Integrity & Anti-Cheat Flags',
      description: 'Server-authoritative timers with tab-switch and impossible-speed detection.',
      image: IMAGES.usecaseDecks,
      moduleTag: 'Section 7 · Fair Protocol',
      details:
        'Correct answers never leave the server before submit. Tab switches and fullscreen exits are logged to attempts.flags; 5+ switches exclude the attempt from leaderboards.',
      highlights: ['5s server submission grace', 'Tab-switch warning at 3 exits', 'Speed anomaly auditing'],
    },
    {
      id: 'test-readiness',
      title: 'G5 Readiness & Weak Topics',
      description: 'Post-test report pinpoints your weakest 3 topics with direct links to notes.',
      image: IMAGES.usecaseVoice,
      moduleTag: 'Module G5 & G6 · Recommender',
      details:
        'Combines topic accuracy, recency, streak, and G4 question difficulty into a 0–100 subject readiness score and queues what you should practice next.',
      highlights: ['Per-topic accuracy & time spent', 'Rubric-graded subjective feedback', 'Deep links to revision notes'],
    },
  ],
  Community: [
    {
      id: 'comm-groups',
      title: 'Branch & Section Rooms',
      description: 'Auto-joined groups by UTU branch, semester, and section like CSE-5-A.',
      image: IMAGES.usecaseBriefs,
      moduleTag: 'Module F · Auto-Joined Groups',
      details:
        'Sign up once with your college, branch, semester, and section. You immediately land in your class room for doubts, CR announcements, and shared notes.',
      highlights: ['Branch + Semester + Section rooms', 'Subject-specific channels', 'CR & moderator controls'],
    },
    {
      id: 'comm-leaderboard',
      title: 'Multi-Scope Leaderboards',
      description: 'Compare XP and streaks across Global UTU, My Branch, My Section, or Weekly.',
      image: IMAGES.usecaseSocial,
      moduleTag: 'Module E · Gamification',
      details:
        'Actionable nudges like "You are #14, 120 XP from #10" keep revision momentum high while daily XP caps and flagged-attempt exclusions keep boards fair.',
      highlights: ['7-Day Streak & PYQ Slayer badges', 'Weekly Monday reset', 'Unique-user upvote XP'],
    },
    {
      id: 'comm-notes',
      title: 'Approved Note Pipeline',
      description: 'Topper notes uploaded by peers enter the RAG corpus after CR approval.',
      image: IMAGES.usecaseDecks,
      moduleTag: 'Module F · Shared Knowledge',
      details:
        'Stop hunting through 500 WhatsApp messages. Approved community notes earn +25 XP, carry contributor credit, and become searchable by every student in the section.',
      highlights: ['Pending -> Approved moderation flow', 'Contributor attribution', 'Instant pgvector indexing'],
    },
    {
      id: 'comm-live',
      title: 'Live Section Quiz Sprints',
      description: 'Compete head-to-head with classmates on high-probability PYQs before exams.',
      image: IMAGES.usecaseVoice,
      moduleTag: 'Module F · Realtime Study Rooms',
      details:
        'Powered by Supabase Realtime so an entire section can run a synchronized 10-question revision sprint the night before finals.',
      highlights: ['Synchronized question timer', 'Live section scoreboard', 'Post-sprint doubt review'],
    },
  ],
};

export const ML_PIPELINE_MODELS = [
  { code: 'G1', name: 'Importance Predictor', task: 'P(cluster appears in next exam)', approach: 'XGBoost / LightGBM (time-split)' },
  { code: 'G2', name: 'Topic / Unit Classifier', task: 'Map question to syllabus unit', approach: 'Sentence embeddings + Logistic Regression' },
  { code: 'G3', name: 'Duplicate Detector', task: 'Cluster reworded UTU PYQs', approach: 'Cosine similarity (>0.85 threshold)' },
  { code: 'G4', name: 'Difficulty Estimator', task: 'Item difficulty per question', approach: 'Correct-rate & attempt time IRT' },
  { code: 'G5', name: 'Readiness Predictor', task: 'Subject readiness score (0–100)', approach: 'Accuracy, recency, streak regression' },
  { code: 'G6', name: 'Next-Question Recommender', task: 'Optimal next practice item', approach: 'Weakest-topic × G1 importance' },
];

export const UPDATES_ARTICLES: UpdateArticle[] = [
  {
    id: 'ml-importance',
    category: 'Module G · ML Pipeline',
    date: 'OVERCLOCK 26’',
    title: 'G1 Importance Predictor: Our Models Decide',
    image: IMAGES.updateAnalytics,
    summary:
      'Why FLOW pairs Gemini explanations with custom CPU-ready scikit-learn & XGBoost models trained on time-split UTU exam history.',
    body: [
      'Most AI study tools simply wrap an LLM prompt. FLOW separates reasoning from prediction: Gemini handles natural-language explanations, structured extraction, and rubric grading, while our custom ML layer makes quantitative decisions.',
      'Our flagship G1 Importance Predictor evaluates each (subject, question cluster, exam year Y) using strictly leakage-free historical features computed only from years prior to Y: historical appearance count, years since last appearance, average gap, total marks weight, and repeat-streak flags.',
      'Evaluated on strict chronological splits (train up to N-2, validate on N-1, test on N), G1 reports Precision@10, Recall@20, and ROC-AUC lift directly against the heuristic formula baseline (0.5·freq + 0.3·marks + 0.2·recency).',
    ],
    metrics: [
      { label: 'Evaluation Split', value: 'Time-Based (No Leakage)' },
      { label: 'Core Metrics', value: 'Precision@10 · ROC-AUC' },
      { label: 'Serving Stack', value: 'FastAPI + joblib (CPU)' },
    ],
  },
  {
    id: 'quiz-protocol',
    category: 'Module D · Test Engine',
    date: 'Protocol Spec',
    title: 'Server-Authoritative Mocks & Integrity',
    image: IMAGES.updateArchitecture,
    summary:
      'How FLOW enforces fair UTU mock exams with server timers, option shuffling, tab-switch flags, and rubric-graded subjective feedback.',
    body: [
      'Every scored test transitions through a deterministic lifecycle: created -> started -> in_progress -> submitted, auto_submitted, or flagged. The client never receives correct answers prior to submission.',
      'Timers are enforced server-side using started_at + duration + 5s network grace. If a student switches tabs or exits fullscreen repeatedly, attempts.flags records the events—issuing a warning at 3 switches and excluding the attempt from leaderboards at 5+.',
      'For Section B and C subjective answers, Gemini grades responses against a key-points rubric extracted from your verified unit notes, returning exact covered points, missed concepts, and deep links to revise.',
    ],
    metrics: [
      { label: 'Timer Authority', value: 'Server + 5s Grace' },
      { label: 'Flag Threshold', value: '3 Warn · 5 Exclude' },
      { label: 'Mock Scoring', value: '1st Attempt Ranked' },
    ],
  },
  {
    id: 'utu-community',
    category: 'Modules E & F · Engagement',
    date: 'Team Prism',
    title: 'Branch Leaderboards & Shared Corpus',
    image: IMAGES.updateCommunity,
    summary:
      'Turning solo midnight cramming into a collaborative UTU section workflow with CR-approved notes and daily streaks.',
    body: [
      'On signup, students auto-join their UTU Branch + Semester group (e.g., CSE Sem 5) and exact Section room (CSE-5-A). Scattered WhatsApp PDFs are replaced by a moderated shared-note pipeline.',
      'When a classmate uploads handwritten or digital notes, Class Representatives approve them into the pgvector RAG corpus—crediting the contributor with +25 XP and surfacing their name on every citation.',
      'Daily 5-question challenges, section leaderboards, and badges like PYQ Slayer and 7-Day Streak keep students engaged weeks before exams rather than just the night before.',
    ],
    metrics: [
      { label: 'Daily Challenge', value: '20 + 30 Bonus XP' },
      { label: 'Approved Note', value: '+25 XP + RAG Credit' },
      { label: 'Leaderboard Scopes', value: 'UTU · Branch · Section' },
    ],
  },
];

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'q1',
    subject: 'CS501 · Operating Systems',
    unit: 'Unit 3 · Deadlocks',
    source: 'PYQ · UTU 2023',
    question:
      'Which of the following is NOT one of the four necessary Coffman conditions for a deadlock to occur?',
    options: [
      'Mutual Exclusion',
      'Hold and Wait',
      'Preemption Allowed',
      'Circular Wait',
    ],
    correctIndex: 2,
    explanation:
      'Deadlock requires No Preemption (not Preemption Allowed), alongside Mutual Exclusion, Hold and Wait, and Circular Wait.',
    citation: 'CS501_Unit3_Notes.pdf, p. 9',
  },
  {
    id: 'q2',
    subject: 'CS502 · DBMS',
    unit: 'Unit 3 · Normalization',
    source: 'PYQ · UTU 2021',
    question:
      'A relation R is in BCNF if and only if for every non-trivial functional dependency X → Y:',
    options: [
      'Y is a prime attribute',
      'X is a superkey of R',
      'X contains no partial dependencies',
      'Y is transitively dependent on X',
    ],
    correctIndex: 1,
    explanation:
      'Boyce-Codd Normal Form (BCNF) strengthens 3NF by requiring that the determinant X of every non-trivial FD must be a superkey.',
    citation: 'CS502_Unit3_DBMS.pdf, p. 22',
  },
  {
    id: 'q3',
    subject: 'CS503 · Computer Networks',
    unit: 'Unit 4 · Transport Layer',
    source: 'AI · Notes Grounded',
    question:
      'In TCP congestion control, what happens to the congestion window (cwnd) immediately after a timeout event?',
    options: [
      'ssthresh is set to cwnd/2 and cwnd resets to 1 MSS',
      'cwnd doubles exponentially from its current value',
      'cwnd reduces by 1 MSS linearly',
      'TCP skips Slow Start and stays in Congestion Avoidance',
    ],
    correctIndex: 0,
    explanation:
      'On timeout, TCP assumes severe congestion: ssthresh becomes cwnd/2 and cwnd resets to 1 MSS to restart Slow Start.',
    citation: 'CS503_Unit4_TCP.pdf, p. 17',
  },
];

export const SAMPLE_LEADERBOARD = [
  { rank: 1, name: 'Himani Pathak', section: 'CSE-5-A', xp: 2480, streak: 14, badge: 'PYQ Slayer' },
  { rank: 2, name: 'Rahul Suthar', section: 'CSE-5-A', xp: 2390, streak: 12, badge: 'Note Contributor' },
  { rank: 3, name: 'Aarav Bisht', section: 'CSE-5-B', xp: 2210, streak: 9, badge: '7-Day Streak' },
  { rank: 4, name: 'Neha Joshi', section: 'CSE-5-A', xp: 2045, streak: 7, badge: 'Topper of the Week' },
];

export interface LibraryItem {
  id: string;
  kind: 'pyq' | 'note';
  code: string;
  subject: string;
  unit: string;
  title: string;
  years?: string[];
  marks?: string;
  probability?: string;
  author?: string;
  pages: number;
  verified: boolean;
  excerpt: string;
  keyPoints: string[];
  citation: string;
}

export const LIBRARY_ITEMS: LibraryItem[] = [
  {
    id: 'pyq-os-banker',
    kind: 'pyq',
    code: 'CS501',
    subject: 'Operating Systems',
    unit: 'Unit 3 · Deadlocks',
    title: "Explain Banker's Algorithm for deadlock avoidance with safety sequence trace.",
    years: ['2019', '2021', '2023', '2024'],
    marks: '10 Marks · Sec C',
    probability: '91% G1 Forecast',
    pages: 3,
    verified: true,
    excerpt: 'Frequently repeated Section C problem requiring Allocation, Max, Need matrices and step-by-step safety verification.',
    keyPoints: [
      'Define Available[m], Max[n][m], Allocation[n][m], Need[n][m] = Max - Allocation.',
      'Run Safety Algorithm: Work = Available, Finish[i] = false; iteratively satisfy Need[i] <= Work.',
      'Resource-Request check simulates allocation and rolls back if unsafe.',
    ],
    citation: 'UTU_2023_CS501.pdf, Sec C Q4(b)',
  },
  {
    id: 'pyq-dbms-bcnf',
    kind: 'pyq',
    code: 'CS502',
    subject: 'DBMS',
    unit: 'Unit 3 · Normalization',
    title: 'Compare 3NF and BCNF with an example relation and lossless-join decomposition.',
    years: ['2020', '2022', '2023'],
    marks: '10 Marks · Sec C',
    probability: '88% G1 Forecast',
    pages: 4,
    verified: true,
    excerpt: 'Tests functional dependency closure, candidate key identification, and why BCNF may sacrifice dependency preservation.',
    keyPoints: [
      '3NF allows X -> Y if X is superkey OR Y is a prime attribute.',
      'BCNF strictly requires X to be a superkey for every non-trivial FD.',
      'Prove lossless join using intersection attribute superkey check.',
    ],
    citation: 'UTU_2022_CS502.pdf, Sec B Q3(a)',
  },
  {
    id: 'pyq-cn-tcp',
    kind: 'pyq',
    code: 'CS503',
    subject: 'Computer Networks',
    unit: 'Unit 4 · Transport Layer',
    title: 'Illustrate TCP Congestion Control (Slow Start, Congestion Avoidance, Fast Recovery).',
    years: ['2018', '2021', '2023'],
    marks: '5 Marks · Sec B',
    probability: '84% G1 Forecast',
    pages: 2,
    verified: true,
    excerpt: 'Covers cwnd growth phases, ssthresh updates on timeout vs triple duplicate ACK.',
    keyPoints: [
      'Slow Start: cwnd doubles every RTT until reaching ssthresh.',
      'Congestion Avoidance: AIMD linear growth (+1 MSS per RTT).',
      'Timeout resets cwnd = 1 MSS; 3 dup ACKs trigger Fast Retransmit.',
    ],
    citation: 'UTU_2021_CS503.pdf, Sec B Q2(c)',
  },
  {
    id: 'pyq-os-belady',
    kind: 'pyq',
    code: 'CS501',
    subject: 'Operating Systems',
    unit: 'Unit 4 · Virtual Memory',
    title: "What is Belady's Anomaly? Demonstrate with FIFO page replacement.",
    years: ['2019', '2021'],
    marks: '2 Marks · Sec A',
    probability: '79% G1 Forecast',
    pages: 1,
    verified: true,
    excerpt: 'Short Section A definition plus frame-count comparison (3 vs 4 frames) on reference string.',
    keyPoints: [
      'Increasing allocated page frames increases total page faults.',
      'Occurs in FIFO; LRU and Optimal are stack algorithms and immune.',
    ],
    citation: 'UTU_2021_CS501.pdf, Sec A Q1(d)',
  },
  {
    id: 'note-os-unit3',
    kind: 'note',
    code: 'CS501',
    subject: 'Operating Systems',
    unit: 'Unit 3 · Deadlocks & Sync',
    title: 'CS501 Unit 3 — Deadlocks, Semaphores & Classical Sync Problems',
    author: 'Himani Pathak (CR Approved)',
    pages: 18,
    verified: true,
    excerpt: 'Concise exam-oriented notes covering Coffman conditions, RAG cycles, Producer-Consumer, and Dining Philosophers.',
    keyPoints: [
      'Includes 6 solved UTU numericals on Banker’s safety sequence.',
      'Clean pseudocode for wait()/signal() without busy waiting.',
      'Indexed in pgvector (42 chunks) for grounded AI citations.',
    ],
    citation: 'CS501_Unit3_Notes.pdf, p. 1–18',
  },
  {
    id: 'note-dbms-norm',
    kind: 'note',
    code: 'CS502',
    subject: 'DBMS',
    unit: 'Unit 3 · Normalization',
    title: 'CS502 Unit 3 — Functional Dependencies & 1NF to BCNF Cheat Sheet',
    author: 'Rahul Suthar (CR Approved)',
    pages: 14,
    verified: true,
    excerpt: 'Step-by-step Armstrong axioms, canonical cover algorithm, and decomposition checklists.',
    keyPoints: [
      'Attribute closure X+ shortcut for finding all candidate keys.',
      'Side-by-side 2NF / 3NF / BCNF decision table.',
      'Indexed in pgvector (36 chunks) for grounded AI citations.',
    ],
    citation: 'CS502_Unit3_DBMS.pdf, p. 1–14',
  },
  {
    id: 'note-cn-tcp',
    kind: 'note',
    code: 'CS503',
    subject: 'Computer Networks',
    unit: 'Unit 4 · Transport Layer',
    title: 'CS503 Unit 4 — TCP Header, Flow Control & Congestion Control',
    author: 'Kavya Negi (CR Approved)',
    pages: 21,
    verified: true,
    excerpt: 'Annotated diagrams of 3-way handshake, sliding window, and congestion window sawtooth.',
    keyPoints: [
      'TCP vs UDP comparison table for 5-mark questions.',
      'Timer calculation (RTT, DevRTT, TimeoutInterval) formula sheet.',
    ],
    citation: 'CS503_Unit4_TCP.pdf, p. 1–21',
  },
];
