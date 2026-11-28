# FLOW: AI Exam Prep for UTU Students
*Find what matters. Learn it. Test it. Stay in the flow.*
**Hackathon:** OVERCLOCK 26' | **PS:** SW-OI-1 Open Innovation (Next-Gen AI & ML) | **Team:** Prism (Rahul Suthar, Himani Pathak)

> This file is the single source of truth for the project. Paste it into any AI coding assistant as context before asking it to build a module.

---

## 1. Problem

Students of Uttarakhand Technical University (UTU) revise the night before exams. They:
- don't know **which questions repeat** across years,
- can't search inside past papers (PYQs are scanned PDFs / images),
- have notes scattered across WhatsApp groups, drives and handwritten pages,
- have no way to **test themselves** or compare progress with peers in the same branch/section.

## 2. Solution (one line)

**FLOW** is an AI study platform that ingests **university notes + PYQs**, finds **high-probability questions per subject/unit**, generates **targeted notes, quizzes and mock tests**, and runs a **leaderboard + branch/section community** to keep students engaged.

## 3. Core Value (the "actual answer" to the PS)

| Student question | What FLOW does |
|---|---|
| "What should I study tonight?" | Topic importance ranking from PYQ frequency analysis |
| "Which questions come repeatedly?" | Repeated / similar question clustering with year tags |
| "Explain this topic from MY syllabus" | RAG answer grounded in uploaded notes + syllabus, with source citations |
| "Am I ready?" | Timed mock tests, weak-topic report, readiness score |
| "Who else is preparing?" | Branch / dept / section communities, shared notes, leaderboard |

---

## 4. Feature Modules

### Module A: Content Ingestion (foundation)
1. Upload PDF / image of notes or PYQ (or admin bulk-uploads).
2. Tag: `university=UTU, course (B.Tech), branch, semester, subject, unit, type(note|pyq), year`.
3. Extract text: **PyMuPDF** first; if page has no text layer, fall back to **Tesseract OCR**.
4. Clean + chunk (500-800 tokens, 100 overlap, keep page + unit metadata).
5. Embed with Gemini embeddings, store in **Supabase pgvector**.
6. For PYQs: additionally extract each **individual question** (with marks, year, section) via Gemini structured output → `questions` table.

### Module B: PYQ Intelligence (the differentiator)
- **Question clustering:** embed every PYQ question, cluster by cosine similarity (>0.85 = same/similar question). Count appearances across years.
- **Topic importance score** per unit:
  `importance = 0.5*freq_norm + 0.3*marks_weight + 0.2*recency_weight`
- Output: "Top 10 most expected questions", "Must-do topics", "Safe-to-skip topics".
- Each result shows the years it appeared in (e.g. 2019, 2021, 2023).

### Module C: AI Tutor / Notes Generator (RAG)
- Chat grounded **only** in the student's subject corpus (filter by subject/unit metadata).
- Actions: *Explain simply*, *Short revision notes*, *10-mark answer*, *2-mark answer*, *Formula sheet*, *Last-night cheat sheet*.
- Every answer shows source chips (file, page). If retrieval confidence is low → say "not found in uploaded material" (no hallucination).

### Module D: Quizzes & Tests (with protocol, see section 7)
- **Practice quiz:** untimed, instant feedback, unlimited.
- **Topic test:** 10-15 Qs, timed, from selected unit.
- **Mock exam:** mimics real UTU paper pattern (sections A/B/C, marks scheme), timed.
- **Daily challenge:** 5 Qs/day, same for everyone → drives streaks + leaderboard.
- Question source mix: real PYQs first, AI-generated (from notes) to fill gaps, flagged as `source=pyq|ai`.

### Module E: Leaderboard (see section 8)
### Module F: Community (see section 9)
### Module G: Custom ML Layer (see below)

---

### Module G: Custom ML Layer (our own models)

**Principle:** Gemini = language (explain, generate, grade). Our models = decisions (what's important, what topic, how ready). Our models run on CPU, are tiny, and deploy on Render with the backend.

| # | Model | Task | Approach | Training data |
|---|---|---|---|---|
| G1 | **Importance predictor** | P(topic/question cluster appears in next exam) | Gradient boosting (XGBoost / LightGBM), logistic regression as baseline | Cluster-by-year table from PYQs |
| G2 | **Topic/unit classifier** | Map a question to a syllabus unit | Sentence embeddings + logistic regression head | Questions labeled with unit (bootstrap with Gemini, verify by hand) |
| G3 | **Duplicate detector** | "Same question, reworded?" | Embedding cosine + tuned threshold; optional fine-tuned sentence model | Labeled question pairs (same / different) |
| G4 | **Difficulty estimator** | Difficulty score per question | Item-response style: from correct-rate + avg time of attempts; cold start from marks + length | `attempt_answers` table |
| G5 | **Readiness predictor** | Predicted score per subject per student | Logistic/linear regression on topic accuracy, recency, streak, time spent | `attempts` history |
| G6 | **Next-question recommender** | What should this student practice next | Weakest-topic x high-importance ranking (rule + G1 + G5) | Outputs of G1, G5 |

#### G1 Importance predictor (flagship model)
- **Unit of prediction:** (subject, question cluster or topic, exam year Y).
- **Label:** 1 if the cluster appeared in the exam of year Y, else 0.
- **Features (computed using only years < Y, no leakage):** appearances count, years since last appearance, average gap between appearances, total marks historically, max marks, number of distinct sections it appeared in, unit's share of total marks, syllabus-position of unit, is-repeat-streak flag.
- **Split:** time-based. Train on years up to N-2, validate on N-1, test on N. Never random-split.
- **Metrics:** Precision@10, Recall@20, ROC-AUC. Always compare against the baseline `importance = 0.5*freq + 0.3*marks + 0.2*recency`. Report the lift in the demo.
- **Small-data reality:** a subject may have only 5-8 papers. Pool data across subjects and branches, use strong regularization, shallow trees, and show the formula baseline as fallback when the model's confidence is low.
- **Output:** probability per cluster, shown to students as "High / Medium / Low chance" plus the years it appeared.

#### G2 Topic classifier
1. Embed each question (Gemini embeddings or a free sentence-transformers model).
2. Bootstrap labels: Gemini zero-shot against the syllabus unit list, then manually fix errors.
3. Train logistic regression on the embeddings. Evaluate with accuracy and macro-F1.
4. At inference, if max probability < 0.6, mark `unit=unknown` and queue for human review.

#### G5 Readiness predictor
- Inputs per student-subject: per-topic accuracy (recency weighted), attempts count, mock score trend, streak, question difficulty mix faced.
- Output: readiness 0-100 plus "weakest 3 topics". Start with a weighted formula, switch to regression once there are enough real attempts (fake/seed attempts clearly labeled for demo).

#### Pipeline and serving
```
/ml
  data/            raw + processed tables (exported from Supabase)
  features.py      feature builders (shared by training + inference)
  train_importance.py  train_topic.py  train_difficulty.py
  evaluate.py      metrics + baseline comparison, writes reports/
  models/          *.joblib (versioned, e.g. importance_v1.joblib)
  serve.py         load models, expose functions to FastAPI
```
- Retrain script runs on demand (`python -m ml.train_importance`) and after new PYQs are ingested.
- FastAPI endpoints: `GET /ml/importance?subject_id=`, `POST /ml/classify-question`, `GET /ml/readiness/{user_id}`, `GET /ml/recommend/{user_id}`.
- Log model version with every prediction so results can be audited.

#### Data collection checklist (do this first, it's the bottleneck)
- [ ] Collect 5+ years of PYQs for at least 2-3 subjects.
- [ ] Extract and clean questions into a CSV: `subject, year, section, marks, question_text`.
- [ ] Label `unit` for each question (Gemini first pass + manual fix).
- [ ] Label 200+ question pairs as same/different for G3.
- [ ] Define the syllabus unit list per subject.

#### What to say to judges
"We don't just wrap an LLM. FLOW trains its own models on UTU exam history to predict what will be asked, classify questions to syllabus units, and estimate each student's readiness. Gemini explains; our models decide." Back it with a metrics slide: model vs baseline Precision@10.

---

---

## 5. System Architecture

```
[Next.js + React + Tailwind]  (Vercel)
        |  REST / JSON
[FastAPI backend]             (Render)
   |-- Ingestion worker  : PyMuPDF -> OCR -> chunk -> embed
   |-- PYQ analyzer      : question extraction -> clustering -> scoring
   |-- RAG service       : retrieve (pgvector) -> Gemini -> cited answer
   |-- ML service        : importance, topic, difficulty, readiness models (scikit-learn/XGBoost)
   |-- Quiz engine       : generate / grade / protocol enforcement
   |-- Leaderboard svc   : XP, ranks, streaks
   |-- Community svc     : groups, posts, shared notes
        |
[Supabase] Postgres + pgvector + Auth + Storage + Realtime
        |
[Google Gemini API] (generation, embeddings, structured JSON)
```

**Free-tier notes:** Render free instances sleep, so ping a `/health` route before the demo. OCR is slow; run ingestion as a background task and show progress.

## 6. Data Model (Postgres / Supabase)

```sql
-- Identity & academic structure
profiles(id uuid pk, name, email, college, branch, semester, section, role, xp int default 0, streak int default 0, created_at)
subjects(id pk, branch, semester, code, name)
units(id pk, subject_id fk, number, title)

-- Content
documents(id pk, subject_id, unit_id null, type text, year int null, storage_path, uploaded_by, status, created_at)
chunks(id pk, document_id, unit_id, page int, content text, embedding vector(768))

-- PYQ intelligence
questions(id pk, subject_id, unit_id, text, marks int, year int, document_id, embedding vector(768), cluster_id null, source text)  -- pyq|ai
question_clusters(id pk, subject_id, unit_id, canonical_text, frequency int, years int[], importance float)

-- Quizzes & tests
tests(id pk, type text, subject_id, unit_id null, duration_sec, total_marks, created_by, starts_at null, ends_at null)
test_questions(test_id, question_id, options jsonb, correct_option, marks, order_no)
attempts(id pk, test_id, user_id, started_at, submitted_at, score, time_taken_sec, status, flags jsonb)
attempt_answers(attempt_id, question_id, selected, is_correct, time_ms)

-- Gamification
xp_events(id pk, user_id, reason, points, created_at)
badges(id pk, code, name), user_badges(user_id, badge_id, earned_at)

-- Community
groups(id pk, type text, branch, semester, section null, name)       -- branch|section|subject|custom
group_members(group_id, user_id, role)
posts(id pk, group_id, author_id, kind text, body, attachment_path null, upvotes int default 0, created_at)  -- question|note|announcement|resource
comments(id pk, post_id, author_id, body, created_at)
```
Use **Row Level Security**: users read their own attempts; group content visible to members only.

---

## 7. Test & Quiz Protocol System

Rules that make tests fair, consistent and meaningful.

**Attempt rules**
| Test type | Attempts | Timer | Counts for leaderboard |
|---|---|---|---|
| Practice quiz | unlimited | none | no (small XP only) |
| Topic test | 3 per day | per-test | best score |
| Mock exam | 1 scored attempt, retakes unscored | strict | first attempt only |
| Daily challenge | 1 per day | 10 min | yes |

**Lifecycle:** `created -> started -> in_progress -> submitted | auto_submitted | flagged`
- Timer is **server-authoritative**: store `started_at`, reject answers after `started_at + duration + 5s grace`.
- Questions + option order are **shuffled per attempt**; correct answer never sent to client before submit.
- Auto-submit on timeout; resumable if the connection drops (same attempt id, remaining time computed server-side).

**Integrity checks (lightweight, hackathon-realistic)**
- Detect tab switches (`visibilitychange`) and fullscreen exit; log count to `attempts.flags`.
- 3+ switches → warning, 5+ → attempt marked `flagged` and excluded from leaderboard.
- Impossible speed (< 2s average per question with high score) → flag.
- One active attempt per user at a time.

**Scoring**
- MCQ: +marks correct, optional negative marking (-25%) for mocks.
- Short/long answers (mock exam): Gemini grades against a rubric derived from notes (key points checklist) → score + feedback. Mark as "AI-graded".
- Post-test report: per-topic accuracy, time per question, weak topics, "revise these 3 topics" with deep links to notes.

---

## 8. Leaderboard System

**XP sources**
| Action | XP |
|---|---|
| Daily challenge completed | 20 + accuracy bonus (up to 30) |
| Topic test | score% x 0.5 |
| Mock exam | score% x 1.0 |
| Daily streak | +5 per consecutive day (cap 50) |
| Helpful community post (upvoted) | +2 per upvote (cap/day) |
| Shared note approved | +25 |

**Boards (filter tabs):** Global UTU | My Branch | My Section | Per Subject | Weekly (resets Monday) | Friends/Group.
**Anti-abuse:** flagged attempts excluded; daily XP cap per source; upvotes from unique users only.
**Display:** rank, avatar, name, XP, streak flame, badges. Show "You are #14, 120 XP from #10" (nudges engagement).
**Badges:** 7-Day Streak, Topper of the Week, PYQ Slayer (50 PYQs correct), Note Contributor, Perfect Score.

---

## 9. Community Layer

- **Auto-joined groups** at signup based on profile: `Branch + Semester` (e.g. CSE Sem 5) and `Section` (e.g. CSE-5-A). Optional subject rooms.
- **Post types:** Doubt, Note/Resource (file upload), Announcement (CR/admin only), Poll.
- **AI assist in doubts:** "Ask FLOW" button auto-replies with a cited answer from the corpus, community can correct/upvote.
- **Shared notes pipeline:** student uploads note -> goes to `pending` -> moderator/CR approves -> becomes part of the RAG corpus (flag `community=true`, show contributor credit).
- **Study rooms (stretch):** scheduled group quiz where the section competes live (Supabase Realtime).
- **Moderation:** report button, CR/admin role per section, profanity filter, rate limits.

---

## 10. Key AI Prompts (starter templates)

**Question extraction (structured JSON)**
```
You are parsing a university exam paper. Extract every question as JSON:
[{"question": str, "marks": int|null, "section": str|null, "unit_guess": str|null}]
Merge sub-parts (a)(b)(c) under one question when they depend on each other.
Return ONLY valid JSON.
```

**RAG answer**
```
Answer ONLY using the context below. If the answer is not in the context, reply:
"This isn't covered in the uploaded material."
Format: short intro, key points (bullets), exam tip. Cite sources as [file, page].
Style: {2-mark | 5-mark | 10-mark}.
Context: {chunks}
Question: {q}
```

**Quiz generation**
```
From the notes below create {n} MCQs for {subject} - {unit}. Difficulty: {level}.
Each: question, 4 options, correct index, 1-line explanation, source page.
Avoid trivial/duplicate questions. Return ONLY JSON.
Notes: {chunks}
```

**Answer grading (rubric)**
```
Question, marks, reference key points, student answer are below.
Score out of {marks} based on key points covered. Return JSON:
{"score": int, "covered": [..], "missed": [..], "feedback": str}
```

---

## 11. API Surface (FastAPI)

```
POST /auth/*                      (Supabase handles)
POST /documents/upload            -> starts ingestion job
GET  /documents/{id}/status
GET  /subjects/{id}/insights      -> top questions, topic importance
POST /chat                        {subject_id, unit_id?, query, mode}
POST /quiz/generate               {subject_id, unit_id?, type, n}
POST /tests/{id}/start            -> attempt_id, questions, server deadline
POST /attempts/{id}/answer        {question_id, selected}
POST /attempts/{id}/submit        -> score + report
POST /attempts/{id}/flag          {event: tab_switch|fullscreen_exit}
GET  /leaderboard?scope=&subject_id=&period=
GET  /groups/me
GET/POST /groups/{id}/posts
POST /posts/{id}/upvote
```

## 12. Frontend Pages (Next.js)

`/` landing | `/dashboard` (readiness, streak, today's plan) | `/subjects/[id]` (units, expected questions) | `/tutor` (chat) | `/tests` (list + start) | `/tests/[id]/attempt` (protocol UI) | `/report/[attemptId]` | `/leaderboard` | `/community/[groupId]` | `/upload` | `/profile`

---

## 13. Build Plan

### MVP (must be demo-ready) - priority order
1. Auth + profile (branch, sem, section).
2. Upload 2-3 subjects' notes + PYQs (pre-seed data yourself; don't depend on live OCR in the demo).
3. RAG tutor with citations.
4. PYQ insights page (top repeated questions, topic importance).
5. Quiz generation + one timed test with the protocol (timer, shuffle, tab-switch flag).
6. Leaderboard (XP + branch/section filter).
7. Community: auto-joined branch/section group with posts + upvotes.

### Stretch
Live group quiz, AI answer grading, shared-note moderation, WhatsApp-style daily challenge reminders, readiness score prediction, Hindi explanations.

### Suggested split (2 people)
- **Rahul:** backend (ingestion, RAG, PYQ analyzer, quiz engine), Supabase schema.
- **Himani:** frontend (dashboard, tutor, test UI, leaderboard, community), UI polish + demo script.
- Sync at: schema freeze -> API contract -> integration -> demo rehearsal.

## 14. Risks & Mitigations
| Risk | Mitigation |
|---|---|
| OCR quality on scanned PYQs | Pre-process, seed cleaned data for demo, allow manual correction |
| Gemini hallucination | Strict grounding prompt, show sources, "not found" fallback |
| Render cold start | Warm up before demo, keep health ping |
| API rate limits | Cache embeddings/answers, batch calls |
| Copyright of notes/PYQs | Student-contributed content, per-user attribution, takedown path; PYQs are institution exam papers |
| Cheating | Server timer, shuffle, flags, only first mock attempt scored |

## 15. Demo Script (3 minutes)
1. Problem hook: "Night before exam, 200 pages, no idea what matters."
2. Upload a PYQ PDF -> watch questions extracted + clustered.
3. Show **"Top expected questions"** with years.
4. Ask the tutor a 10-mark question -> cited answer.
5. Take a 5-question timed test (show tab-switch warning) -> report with weak topics.
6. Leaderboard: section rank jumps. Community: classmate's shared note + AI-assisted doubt.
7. Close: impact (students, saved hours), roadmap to other universities.

## 16. Success Metrics
Time to find important questions (minutes -> seconds), quiz completion rate, daily active streaks, answer groundedness (% with valid citation), notes shared per section.
