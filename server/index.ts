import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import multer from 'multer';
import {
  KNOWLEDGE_CORPUS,
  classifyQuestionUnit,
  predictImportance,
  retrieveRelevantChunks,
  addUserChunks,
} from './mlEngine';
import type { KnowledgeChunk } from './mlEngine';
import {
  ensureInit,
  loadDB,
  saveDB,
  saveDBAsync,
  type StoredNote,
  type ExtractedQuestion,
  type ServerTestAttempt,
  type StoredPost,
  type UserStatsRecord,
} from './store';
import { SERVER_QUESTIONS, type ServerQuestion } from './questionBank';
import { supabaseAdmin } from './supabaseAdmin';

dotenv.config();

const app = express();
app.use(express.json());

// Hydrate DB from Supabase on cold start, then populate KNOWLEDGE_CORPUS
let _corpusHydrated = false;
app.use(async (_req, _res, next) => {
  await ensureInit();
  if (!_corpusHydrated) {
    hydrateCorpusFromDB();
    _corpusHydrated = true;
  }
  next();
});

const _dirname =
  typeof import.meta?.url === 'string'
    ? path.dirname(fileURLToPath(import.meta.url))
    : process.cwd();
const uploadsDir = process.env.VERCEL
  ? '/tmp/uploads'
  : path.resolve(_dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Keep original extension on disk so direct file viewing works cleanly
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safeBase = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeBase}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 15 * 1024 * 1024 } });

const PORT = Number(process.env.PORT || process.env.API_PORT || 8000);
const geminiKey = process.env.GEMINI_API_KEY;
const ai =
  geminiKey && geminiKey !== 'MY_GEMINI_API_KEY'
    ? new GoogleGenAI({ apiKey: geminiKey })
    : null;

const MODEL_CHAIN = [
  'gemini-flash-lite-latest',
  'gemini-3.5-flash-lite',
  'gemini-3.7-flash',
  'gemini-3.8-flash',
];

// Hydrate KNOWLEDGE_CORPUS with any persisted user notes on startup
function hydrateCorpusFromDB() {
  const db = loadDB();
  let restored = 0;
  for (const note of db.notes) {
    if (!note.extractedText) continue;
    const words = note.extractedText.split(/\s+/);
    const CHUNK_SIZE = 300;
    const chunks: KnowledgeChunk[] = [];
    for (let i = 0; i < words.length; i += CHUNK_SIZE) {
      const segment = words.slice(i, i + CHUNK_SIZE).join(' ').trim();
      if (segment.length < 20) continue;
      const pageEstimate = Math.floor(i / CHUNK_SIZE) + 1;
      chunks.push({
        id: `${note.id}-c${i}`,
        subject: note.subject,
        unit: note.unit,
        citation: `${note.fileName || note.title}, chunk ${pageEstimate}`,
        content: segment,
        yearsAppeared: [new Date().getFullYear().toString()],
        marksWeight: 5,
        importanceLabel: 'Medium',
        importanceScore: 0.5,
      });
    }
    if (chunks.length > 0) {
      addUserChunks(chunks);
      restored += chunks.length;
    }
  }
  if (restored > 0) {
    console.log(`Restored ${restored} chunks from ${db.notes.length} persisted notes`);
  }
}
// hydrateCorpusFromDB() is now called in the middleware after ensureInit()

function getReqUser(req: express.Request): UserStatsRecord {
  const userId = (req.header('x-flow-user-id') || 'demo-student').trim();
  const name = (req.header('x-flow-user-name') || 'Student').trim();
  const branch = (req.header('x-flow-branch') || 'B.Tech AIML').trim();
  const semester = (req.header('x-flow-semester') || 'Sem 1').trim();
  const section = (req.header('x-flow-section') || 'AIML-1-A').trim();

  const db = loadDB();
  if (!db.users[userId]) {
    db.users[userId] = {
      userId,
      name,
      branch,
      semester,
      section,
      xp: 0,
      streak: 0,
      dailyCompletedDates: [],
    };
    saveDB(db);
  }
  return db.users[userId];
}

/* ─────────────────────────── 0. Foundation ─────────────────────────── */
const healthHandler = (_req: express.Request, res: express.Response) => {
  const db = loadDB();
  res.json({
    status: 'ok',
    db: 'connected',
    geminiConfigured: Boolean(ai),
    corpusChunks: KNOWLEDGE_CORPUS.length,
    storedNotes: db.notes.length,
    models: ['G1-Importance', 'G2-UnitClassifier', 'G5-Readiness'],
    supabaseConnected: Boolean(supabaseAdmin),
    vercel: Boolean(process.env.VERCEL),
    envKeys: {
      gemini: Boolean(geminiKey),
      supaUrl: Boolean(process.env.VITE_SUPABASE_URL),
      serviceRole: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    },
  });
};
app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

app.get('/api/me', (req, res) => {
  const user = getReqUser(req);
  res.json({ user });
});

// Direct file download / inline viewing for uploaded notes
app.get('/api/files/:filename', (req, res) => {
  const safeName = path.basename(req.params.filename);
  const fullPath = path.resolve(uploadsDir, safeName);
  if (!fullPath.startsWith(uploadsDir) || !fs.existsSync(fullPath)) {
    return res.status(404).json({ error: 'File not found.' });
  }
  return res.sendFile(fullPath);
});

/* ─────────────────────────── 1. Notes & OCR ─────────────────────────── */
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif']);
const MIME_MAP: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
};

async function geminiOCR(filePath: string, mimeType: string): Promise<string> {
  if (!ai) throw new Error('Gemini API not configured — cannot OCR scanned documents.');
  const fileData = fs.readFileSync(filePath);
  const base64 = fileData.toString('base64');

  for (const model of MODEL_CHAIN.slice(0, 3)) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType, data: base64 } },
              {
                text: 'Extract ALL text from this document exactly as written. Preserve headings, bullet points, numbering, and paragraph structure. Output only the extracted text, nothing else.',
              },
            ],
          },
        ],
      });
      const text = response.text || '';
      if (text.trim().length > 10) return text;
    } catch (err: any) {
      console.error(`OCR model ${model} failed: ${err.status || err.message}`);
    }
  }
  throw new Error('OCR failed — all Gemini models unavailable. Try again later.');
}

app.get('/api/notes', (req, res) => {
  const user = getReqUser(req);
  const { year, semester, subject, kind } = req.query as {
    year?: string;
    semester?: string;
    subject?: string;
    kind?: string;
  };
  const db = loadDB();
  let visible = db.notes.filter(
    (n) => n.uploadedBy === user.userId || n.visibility === 'approved' || n.visibility === 'pending'
  );
  if (year && year !== 'All') {
    visible = visible.filter((n) => n.year === year);
  }
  if (semester && semester !== 'All') {
    visible = visible.filter((n) => n.semester === semester);
  }
  if (subject && subject !== 'All') {
    visible = visible.filter((n) => n.subject.toLowerCase() === subject.toLowerCase());
  }
  if (kind && kind !== 'all') {
    visible = visible.filter((n) => n.kind === kind);
  }
  res.json({ notes: visible });
});

app.patch('/api/notes/:id/visibility', (req, res) => {
  const { visibility } = req.body as { visibility?: 'private' | 'pending' | 'approved' };
  if (!visibility || !['private', 'pending', 'approved'].includes(visibility)) {
    return res.status(400).json({ error: 'Invalid visibility state.' });
  }
  const db = loadDB();
  const note = db.notes.find((n) => n.id === req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found.' });

  note.visibility = visibility;
  note.verified = visibility === 'approved';
  saveDB(db);
  return res.json({ note });
});

app.delete('/api/notes/:id', (req, res) => {
  const db = loadDB();
  const idx = db.notes.findIndex((n) => n.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Note not found.' });
  const [removed] = db.notes.splice(idx, 1);
  if (removed.fileUrl) {
    const fname = path.basename(removed.fileUrl);
    const fpath = path.resolve(uploadsDir, fname);
    if (fs.existsSync(fpath)) {
      try { fs.unlinkSync(fpath); } catch { /* ignore */ }
    }
  }
  saveDB(db);
  return res.json({ success: true });
});

app.post('/api/upload-notes', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const user = getReqUser(req);
    const {
      subject = 'General',
      code = '',
      unit = 'General',
      year = '',
      semester = user.semester || 'Sem 5',
      branch = 'B.Tech AIML',
      kind = 'note',
      visibility = 'private',
    } = req.body;
    const noteKind: 'note' | 'pyq' = kind === 'pyq' ? 'pyq' : 'note';
    const derivedYear =
      year ||
      (semester === 'Sem 1' || semester === 'Sem 2'
        ? 'Year 1'
        : semester === 'Sem 3' || semester === 'Sem 4'
          ? 'Year 2'
          : semester === 'Sem 5' || semester === 'Sem 6'
            ? 'Year 3'
            : 'Year 4');

    const filePath = req.file.path;
    const savedFileName = path.basename(filePath);
    const originalName = req.file.originalname;
    const ext = path.extname(originalName).toLowerCase();

    let rawText = '';
    let ocrUsed = false;

    if (IMAGE_EXTS.has(ext)) {
      rawText = await geminiOCR(filePath, MIME_MAP[ext] || 'image/png');
      ocrUsed = true;
    } else if (ext === '.pdf') {
      try {
        const { PDFParse } = await import('pdf-parse');
        const dataBuffer = fs.readFileSync(filePath);
        const pdf: any = new PDFParse({ data: new Uint8Array(dataBuffer) });
        await pdf.load();
        const textResult = await pdf.getText();
        rawText = textResult.text || '';
      } catch {
        rawText = '';
      }

      if (rawText.replace(/\s/g, '').length < 50) {
        rawText = await geminiOCR(filePath, 'application/pdf');
        ocrUsed = true;
      }
    } else {
      rawText = fs.readFileSync(filePath, 'utf-8');
    }

    if (!rawText.trim()) {
      return res.status(400).json({ error: 'Could not extract any text from the file.' });
    }

    const words = rawText.split(/\s+/);
    const CHUNK_SIZE = 300;
    const chunks: KnowledgeChunk[] = [];
    const noteId = `note-${Date.now()}`;

    for (let i = 0; i < words.length; i += CHUNK_SIZE) {
      const segment = words.slice(i, i + CHUNK_SIZE).join(' ').trim();
      if (segment.length < 20) continue;

      const pageEstimate = Math.floor(i / CHUNK_SIZE) + 1;
      chunks.push({
        id: `${noteId}-c${i}`,
        subject,
        unit,
        citation: `${originalName}, chunk ${pageEstimate}`,
        content: segment,
        yearsAppeared: [new Date().getFullYear().toString()],
        marksWeight: 5,
        importanceLabel: 'Medium',
        importanceScore: 0.5,
      });
    }

    addUserChunks(chunks);

    // Build key points from first few sentences
    const sentences = rawText
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .filter((s) => s.length > 20)
      .slice(0, 4);

    // Upload file to Supabase Storage for persistence
    let publicFileUrl = `/api/files/${savedFileName}`;
    if (supabaseAdmin) {
      try {
        const fileBuffer = fs.readFileSync(filePath);
        const storagePath = `notes/${savedFileName}`;
        const { error: storageError } = await supabaseAdmin.storage
          .from('study-materials')
          .upload(storagePath, fileBuffer, {
            contentType: MIME_MAP[ext] || 'application/octet-stream',
            upsert: true,
          });
        if (!storageError) {
          const { data: urlData } = supabaseAdmin.storage
            .from('study-materials')
            .getPublicUrl(storagePath);
          publicFileUrl = urlData.publicUrl;
        } else {
          console.warn('Storage upload error:', storageError.message);
        }
      } catch (storageErr: any) {
        console.warn('Storage upload failed, using local URL:', storageErr.message);
      }
    }

    const newNote: StoredNote = {
      id: noteId,
      slug: `${subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      kind: noteKind,
      code: code || subject.slice(0, 4).toUpperCase(),
      subject,
      unit,
      branch,
      year: derivedYear,
      semester,
      title: originalName.replace(/\.[^.]+$/, ''),
      author: user.name,
      pages: Math.max(1, Math.ceil(words.length / 300)),
      verified: visibility === 'approved',
      visibility: visibility === 'pending' ? 'pending' : 'private',
      excerpt: rawText.slice(0, 260).replace(/\s+/g, ' ').trim() + (rawText.length > 260 ? '...' : ''),
      extractedText: rawText,
      keyPoints: sentences.length > 0 ? sentences : [`Uploaded ${noteKind === 'pyq' ? 'PYQ' : 'student note'} indexed for FLOW AI search.`],
      citation: `${originalName}, ${chunks.length} chunks`,
      fileUrl: publicFileUrl,
      fileName: originalName,
      mimeType: MIME_MAP[ext] || 'text/plain',
      chunksCount: chunks.length,
      ocrUsed,
      uploadedBy: user.userId,
      createdAt: new Date().toISOString(),
    };

    const db = loadDB();
    db.notes.unshift(newNote);
    await saveDBAsync(db);

    return res.json({
      success: true,
      fileName: originalName,
      chunksAdded: chunks.length,
      totalCorpusSize: KNOWLEDGE_CORPUS.length,
      ocrUsed,
      note: newNote,
    });
  } catch (err: any) {
    console.error('Upload error:', err);
    return res.status(500).json({ error: err.message || 'Upload processing failed.' });
  }
});

/* ─────────────────────────── 2. PYQs & Question Extraction ─────────────────────────── */
app.get('/api/pyqs', (req, res) => {
  const { subject, q } = req.query as { subject?: string; q?: string };
  const db = loadDB();
  let list = [...db.questions];

  if (subject && subject !== 'All') {
    list = list.filter((item) => item.subject.toLowerCase() === subject.toLowerCase());
  }

  if (q && q.trim()) {
    const terms = q.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
    list = list
      .map((item) => {
        const hay = `${item.subject} ${item.unit} ${item.text}`.toLowerCase();
        const hits = terms.filter((t) => hay.includes(t)).length;
        return { item, hits };
      })
      .filter((x) => x.hits > 0)
      .sort((a, b) => b.hits - a.hits || b.item.probabilityScore - a.item.probabilityScore)
      .map((x) => x.item);
  } else {
    list.sort((a, b) => b.probabilityScore - a.probabilityScore);
  }

  res.json({ questions: list });
});

app.post('/api/pyqs/extract', upload.single('file'), async (req, res) => {
  try {
    const { subject = 'Operating Systems', year = '2024', rawText: bodyText } = req.body;
    let rawText = bodyText || '';
    let originalName = `UTU_${year}_${subject.replace(/\s+/g, '_')}.pdf`;

    if (req.file) {
      originalName = req.file.originalname;
      const ext = path.extname(originalName).toLowerCase();
      if (ext === '.pdf') {
        try {
          const { PDFParse } = await import('pdf-parse');
          const dataBuffer = fs.readFileSync(req.file.path);
          const pdf: any = new PDFParse({ data: new Uint8Array(dataBuffer) });
          await pdf.load();
          const textResult = await pdf.getText();
          rawText = textResult.text || '';
        } catch {
          rawText = '';
        }
        if (rawText.replace(/\s/g, '').length < 50 && ai) {
          rawText = await geminiOCR(req.file.path, 'application/pdf');
        }
      } else if (IMAGE_EXTS.has(ext) && ai) {
        rawText = await geminiOCR(req.file.path, MIME_MAP[ext] || 'image/png');
      } else {
        rawText = fs.readFileSync(req.file.path, 'utf-8');
      }
    }

    if (!rawText.trim()) {
      return res.status(400).json({ error: 'Provide a PYQ file or question text to extract.' });
    }

    let extracted: { text: string; marks: number; section: 'A' | 'B' | 'C'; unit?: string }[] = [];

    if (ai) {
      try {
        const prompt = `Extract exam questions from this UTU question paper text. Return ONLY a JSON array of objects with keys: "text" (string), "marks" (number: 2, 5, or 10), "section" ("A", "B", or "C"), "unit" (short topic string). Max 8 questions.\n\nText:\n${rawText.slice(0, 5000)}`;
        const response = await ai.models.generateContent({
          model: MODEL_CHAIN[0],
          contents: prompt,
        });
        const jsonMatch = (response.text || '').match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          extracted = JSON.parse(jsonMatch[0]);
        }
      } catch (err) {
        console.warn('Gemini PYQ extraction failed, using line parser:', err);
      }
    }

    if (extracted.length === 0) {
      const lines = rawText
        .split(/\r?\n/)
        .map((l: string) => l.trim())
        .filter((l: string) => l.length > 20)
        .slice(0, 6);
      extracted = lines.map((line: string, idx: number) => ({
        text: line,
        marks: idx < 2 ? 2 : idx < 4 ? 5 : 10,
        section: idx < 2 ? 'A' : idx < 4 ? 'B' : 'C',
        unit: classifyQuestionUnit(line).unit,
      }));
    }

    const db = loadDB();
    const added: ExtractedQuestion[] = extracted.map((q, idx) => {
      const unitInfo = q.unit || classifyQuestionUnit(q.text).unit;
      const imp = predictImportance([String(year)], q.marks || 5);
      return {
        id: `pyq-${Date.now()}-${idx}`,
        subject,
        unit: unitInfo,
        section: q.section || 'B',
        marks: q.marks || 5,
        year: String(year),
        text: q.text,
        yearsAppeared: [String(year)],
        probability: imp.label,
        probabilityScore: imp.score,
        source: 'pyq',
        citation: `${originalName}, Sec ${q.section || 'B'}`,
      };
    });

    db.questions.unshift(...added);
    saveDB(db);
    return res.json({ success: true, extractedCount: added.length, questions: added });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'PYQ extraction failed.' });
  }
});

/* ─────────────────────────── 3. Sample Paper Generator ─────────────────────────── */
app.post('/api/sample-paper', async (req, res) => {
  const { subject = 'Operating Systems', pattern = 'A' } = req.body as {
    subject?: string;
    pattern?: 'A' | 'B';
  };
  const db = loadDB();

  const subjectPyqs = db.questions
    .filter((q) => q.subject.toLowerCase() === subject.toLowerCase())
    .sort((a, b) => b.probabilityScore - a.probabilityScore);

  /*
   * UTU Paper Pattern A (Even Sem 2023-24):
   *   Q1-Q2: each has 6 parts at 5 marks (attempt any 4) → 20 each
   *   Q3-Q5: each has 3 parts at 10 marks (attempt any 2) → 20 each
   *   Total: 100 marks, 14 parts attempted
   *
   * UTU Paper Pattern B (Odd Sem 2024-25):
   *   Q1-Q5: each has 3 parts at 10 marks (attempt any 2, some split 5+5)
   *   Total: 100 marks, 10 parts attempted
   */

  const fiveMarkPool = subjectPyqs.filter((q) => q.marks <= 5);
  const tenMarkPool = subjectPyqs.filter((q) => q.marks > 5);

  // Helper to build a question (ExtractedQuestion) with proper marks
  const makeFallback = (marks: number, unitNum: number, idx: number): ExtractedQuestion => ({
    id: `sp-fb-${Date.now()}-${idx}`,
    subject,
    unit: `Unit ${unitNum}`,
    section: marks <= 5 ? 'A' : 'B',
    marks,
    year: '2026',
    text: marks <= 5
      ? `Define and explain a core concept from Unit ${unitNum} of ${subject} with a suitable example.`
      : `Discuss the key principles, algorithms, and design trade-offs in Unit ${unitNum} of ${subject}. Illustrate with diagrams where applicable.`,
    yearsAppeared: ['AI Forecast'],
    probability: 'High',
    probabilityScore: 0.80,
    source: 'ai',
    citation: 'FLOW AI · Notes Grounded',
  });

  // Try to generate AI questions grounded in notes
  const aiQuestions: ExtractedQuestion[] = [];
  const totalSlotsNeeded = pattern === 'A' ? 18 : 15; // 12 five-mark + 6 ten-mark for A; 15 ten-mark for B
  const availableCount = fiveMarkPool.length + tenMarkPool.length;

  if (ai && availableCount < totalSlotsNeeded) {
    try {
      const notesContext = KNOWLEDGE_CORPUS.filter(
        (c) => c.subject.toLowerCase() === subject.toLowerCase()
      )
        .map((c) => `${c.unit}: ${c.content}`)
        .join('\n')
        .slice(0, 3500);

      const needed = totalSlotsNeeded - availableCount;
      const marksOptions = pattern === 'A' ? '5 or 10' : '10';
      const prompt = `Generate ${needed} UTU B.Tech exam questions for "${subject}" grounded in these notes:\n${notesContext || subject}\nEach question is worth ${marksOptions} marks. Return ONLY a JSON array of objects: {"text": "...", "marks": ${marksOptions === '10' ? '10' : '5|10'}, "unit": "Unit ..."}.`;
      const response = await ai.models.generateContent({ model: MODEL_CHAIN[0], contents: prompt });
      const match = (response.text || '').match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]) as { text: string; marks: number; unit: string }[];
        parsed.forEach((item, idx) => {
          aiQuestions.push({
            id: `ai-sp-${Date.now()}-${idx}`,
            subject,
            unit: item.unit || 'Syllabus Core',
            section: (item.marks || 10) <= 5 ? 'A' : 'B',
            marks: item.marks || 10,
            year: '2026',
            text: item.text,
            yearsAppeared: ['AI Forecast'],
            probability: 'High',
            probabilityScore: 0.85,
            source: 'ai',
            citation: 'FLOW AI · Notes Grounded',
          });
        });
      }
    } catch {
      // Fallback below
    }
  }

  const allFive = [...fiveMarkPool, ...aiQuestions.filter((q) => q.marks <= 5)];
  const allTen = [...tenMarkPool, ...aiQuestions.filter((q) => q.marks > 5)];

  // Pick from pool or generate fallback
  const pick = (pool: ExtractedQuestion[], marks: number, count: number, used: Set<string>): ExtractedQuestion[] => {
    const result: ExtractedQuestion[] = [];
    for (const q of pool) {
      if (result.length >= count) break;
      if (!used.has(q.id)) { result.push(q); used.add(q.id); }
    }
    let fbIdx = 0;
    while (result.length < count) {
      const fb = makeFallback(marks, (fbIdx % 5) + 1, fbIdx);
      result.push(fb);
      fbIdx++;
    }
    return result;
  };

  const usedIds = new Set<string>();

  interface PaperQuestion {
    qNumber: number;
    choiceRule: string;
    marksEach: number;
    totalMarks: number;
    parts: ExtractedQuestion[];
  }

  let questions: PaperQuestion[];

  if (pattern === 'A') {
    // Pattern A: Q1-Q2 have 6 parts × 5M (attempt 4), Q3-Q5 have 3 parts × 10M (attempt 2)
    questions = [
      { qNumber: 1, choiceRule: 'Attempt any 4 of 6', marksEach: 5, totalMarks: 20, parts: pick(allFive, 5, 6, usedIds) },
      { qNumber: 2, choiceRule: 'Attempt any 4 of 6', marksEach: 5, totalMarks: 20, parts: pick(allFive, 5, 6, usedIds) },
      { qNumber: 3, choiceRule: 'Attempt any 2 of 3', marksEach: 10, totalMarks: 20, parts: pick(allTen, 10, 3, usedIds) },
      { qNumber: 4, choiceRule: 'Attempt any 2 of 3', marksEach: 10, totalMarks: 20, parts: pick(allTen, 10, 3, usedIds) },
      { qNumber: 5, choiceRule: 'Attempt any 2 of 3', marksEach: 10, totalMarks: 20, parts: pick(allTen, 10, 3, usedIds) },
    ];
  } else {
    // Pattern B: Q1-Q5 each have 3 parts × 10M (attempt 2)
    questions = [
      { qNumber: 1, choiceRule: 'Attempt any 2 of 3', marksEach: 10, totalMarks: 20, parts: pick(allTen, 10, 3, usedIds) },
      { qNumber: 2, choiceRule: 'Attempt any 2 of 3', marksEach: 10, totalMarks: 20, parts: pick(allTen, 10, 3, usedIds) },
      { qNumber: 3, choiceRule: 'Attempt any 2 of 3', marksEach: 10, totalMarks: 20, parts: pick(allTen, 10, 3, usedIds) },
      { qNumber: 4, choiceRule: 'Attempt any 2 of 3', marksEach: 10, totalMarks: 20, parts: pick(allTen, 10, 3, usedIds) },
      { qNumber: 5, choiceRule: 'Attempt any 2 of 3', marksEach: 10, totalMarks: 20, parts: pick(allTen, 10, 3, usedIds) },
    ];
  }

  const patternLabel = pattern === 'A' ? 'Even Semester Pattern' : 'Odd Semester Pattern';

  res.json({
    paper: {
      title: `UTU Model Question Paper · ${subject}`,
      subtitle: patternLabel,
      duration: '3 Hours',
      maxMarks: 100,
      pattern,
      generatedAt: new Date().toISOString(),
      questions,
    },
  });
});

/* ─────────────────────────── 4. AI Tutor (RAG + General + 5-Mark) ─────────────────────────── */
app.post('/api/chat', async (req, res) => {
  const { query, mode = 'explain', contextTitle, subjectFilter, unitFilter } = req.body as {
    query?: string;
    mode?: 'explain' | '5mark' | '10mark' | 'cheatsheet' | 'revision';
    contextTitle?: string;
    subjectFilter?: string;
    unitFilter?: string;
  };

  if (!query || !query.trim()) {
    return res.status(400).json({ error: 'Query is required.' });
  }

  const filterPrefix = [subjectFilter, unitFilter, contextTitle].filter(Boolean).join(' ');
  const searchQuery = filterPrefix ? `${filterPrefix} ${query}` : query;
  const { chunks, topConfidence } = retrieveRelevantChunks(searchQuery, 3);
  const hasCorpusMatch = chunks.length > 0 && topConfidence >= 0.06;

  const styleLabel =
    mode === '5mark'
      ? '5-mark medium structured answer with key points and example'
      : mode === '10mark'
        ? '10-mark structured exam answer with diagram/steps'
        : mode === 'cheatsheet'
          ? 'last-night bullet cheat sheet'
          : mode === 'revision'
            ? 'concise revision notes with key terms and quick recall points'
            : 'clear student-friendly explanation';

  if (ai) {
    let prompt: string;
    let citations: string[] = [];
    let examRelevance: string | null = null;
    let sourceTag: string;

    if (hasCorpusMatch) {
      const primary = chunks[0];
      const importance = predictImportance(primary.yearsAppeared, primary.marksWeight);
      citations = chunks.map((c) => c.citation);
      const contextText = chunks.map((c) => `[${c.citation}]: ${c.content}`).join('\n\n');
      examRelevance = `${importance.label} chance (${Math.round(importance.score * 100)}%) · Appeared: ${importance.yearsAppeared.join(', ')}`;
      sourceTag = 'gemini-rag';

      prompt = `You are FLOW AI — a friendly senior tutor helping a UTU engineering student.
Write in plain, natural, human-friendly English (NO LaTeX or dollar-sign math like $O(n)$ or $\\mathcal{O}$; write "O(n)" or "Need is less than or equal to Work" in plain words).
Answer using the context below as your primary source, and explain it simply so any student can understand immediately.

FORMAT RULES (follow exactly):
- Start with a short 1-2 sentence intro paragraph explaining the concept simply.
- Use markdown headings (## or ###) to separate major sections when answering 10-mark or 5-mark questions.
- Use bullet points (- ) with **bold lead terms:** followed by the explanation.
- For numbered steps or algorithms, use "1. **Step name:** explanation" format.
- Keep each point concise — one concept per bullet.
- End with a clear, actionable exam tip.
- Write like you are explaining to a friend — warm, clear, no jargon unless defined.

Style: ${styleLabel}.
Exam relevance: ${importance.label} chance (appeared in ${importance.yearsAppeared.join(', ')})
Context:
${contextText}

Question: ${query}`;
    } else {
      sourceTag = 'gemini-general';
      prompt = `You are FLOW AI — a friendly study assistant for UTU engineering students.
Write in plain, natural, human-friendly English. NEVER use LaTeX or dollar-sign math notation (write "O(log n)" instead of "$\\mathcal{O}(\\log n)$").
You can answer ANY question — academics, programming, science, math, career advice, or casual conversation.

FORMAT RULES (follow exactly):
- Start with a short 1-2 sentence intro paragraph.
- Use bullet points (- ) with **bold lead terms:** followed by the explanation for key points.
- For step-by-step processes, use "1. **Step name:** explanation" format.
- Keep language warm, clear, and easy for a human to read — like explaining to a friend.
- Use markdown headings (## or ###) only for 10-mark or longer answers.

Style: ${styleLabel}.

Question: ${query}`;
    }

    for (const model of MODEL_CHAIN) {
      try {
        const response = await ai.models.generateContent({ model, contents: prompt });
        return res.json({
          answer: response.text || "Sorry, I couldn't generate a response. Please try again.",
          citations,
          examRelevance,
          source: `${sourceTag} (${model})`,
        });
      } catch (err: any) {
        console.error(`Model ${model} failed (${err.status || 'unknown'}), trying next...`);
      }
    }
  }

  if (hasCorpusMatch) {
    const primary = chunks[0];
    const importance = predictImportance(primary.yearsAppeared, primary.marksWeight);
    return res.json({
      answer: `**${primary.subject} — ${primary.unit}**\n\n${primary.content}\n\n**Exam Tip:** Focus on the exact definitions and step-by-step trace for ${primary.marksWeight}-mark UTU questions.`,
      citations: chunks.map((c) => c.citation),
      examRelevance: `${importance.label} chance (${Math.round(importance.score * 100)}%) · Appeared: ${importance.yearsAppeared.join(', ')}`,
      source: 'local-rag-ml',
    });
  }

  return res.json({
    answer:
      "I'm currently in offline fallback mode. Ask about Operating Systems, DBMS Normalization, TCP Congestion Control, or any notes you've uploaded!",
    citations: [],
    examRelevance: null,
    source: 'local-fallback',
  });
});

/* ─────────────────────────── 5. Timed Tests & Daily Challenge ─────────────────────────── */
function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildClientQuestionPayload(q: ServerQuestion) {
  // Shuffle options and track the new correct index server-side
  const indexed = q.options.map((opt, idx) => ({ opt, isCorrect: idx === q.correctIndex }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIndex = shuffled.findIndex((o) => o.isCorrect);
  return {
    clientQuestion: {
      id: q.id,
      subject: q.subject,
      unit: q.unit,
      source: q.source,
      question: q.question,
      options: shuffled.map((o) => o.opt),
      citation: q.citation,
    },
    correctIndex: newCorrectIndex,
  };
}

app.post('/api/tests/start', (req, res) => {
  const user = getReqUser(req);
  const { testType = 'practice', subject = 'All', difficulty = 'medium', count = 6 } = req.body as {
    testType?: 'practice' | 'topic' | 'mock' | 'daily' | 'sample-paper';
    subject?: string;
    difficulty?: string;
    count?: number;
  };

  const db = loadDB();
  const today = new Date().toISOString().slice(0, 10);

  if (testType === 'daily' && user.dailyCompletedDates.includes(today)) {
    return res.status(400).json({ error: "You've already completed today's Daily Challenge!" });
  }

  let pool = [...SERVER_QUESTIONS];
  if (subject !== 'All') {
    const filtered = pool.filter((q) => q.subject.toLowerCase() === subject.toLowerCase());
    if (filtered.length > 0) pool = filtered;
  }

  let selected: ServerQuestion[];
  if (testType === 'daily') {
    if (!db.dailyChallenge || db.dailyChallenge.date !== today) {
      const picked = shuffleArray(SERVER_QUESTIONS).slice(0, 5);
      db.dailyChallenge = { date: today, questionIds: picked.map((q) => q.id) };
      saveDB(db);
    }
    selected = db.dailyChallenge.questionIds
      .map((id) => SERVER_QUESTIONS.find((q) => q.id === id)!)
      .filter(Boolean);
  } else {
    selected = shuffleArray(pool).slice(0, Math.min(count, pool.length));
  }

  const durationSec = testType === 'daily' ? 600 : selected.length * 60;
  const startedAt = Date.now();
  const deadlineAt = startedAt + durationSec * 1000;

  const answerKey: Record<string, number> = {};
  const optionMap: Record<string, string[]> = {};
  const clientQuestions = selected.map((q) => {
    const built = buildClientQuestionPayload(q);
    answerKey[q.id] = built.correctIndex;
    optionMap[q.id] = built.clientQuestion.options;
    return built.clientQuestion;
  });

  const attempt: ServerTestAttempt = {
    id: `att-${Date.now()}`,
    userId: user.userId,
    userName: user.name,
    testType,
    subject,
    difficulty,
    questionIds: selected.map((q) => q.id),
    answerKey,
    optionMap,
    startedAt,
    deadlineAt,
    tabSwitches: 0,
    fullscreenExits: 0,
    flagged: false,
    totalQuestions: selected.length,
  };

  db.attempts.unshift(attempt);
  saveDB(db);

  res.json({
    attemptId: attempt.id,
    testType,
    startedAt,
    deadlineAt,
    durationSec,
    questions: clientQuestions,
  });
});

app.post('/api/tests/:attemptId/event', (req, res) => {
  const { type } = req.body as { type: 'tab_switch' | 'fullscreen_exit' };
  const db = loadDB();
  const attempt = db.attempts.find((a) => a.id === req.params.attemptId);
  if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });

  if (type === 'tab_switch') attempt.tabSwitches += 1;
  if (type === 'fullscreen_exit') attempt.fullscreenExits += 1;

  const totalViolations = attempt.tabSwitches + attempt.fullscreenExits;
  if (totalViolations >= 5) attempt.flagged = true;
  saveDB(db);

  res.json({
    tabSwitches: attempt.tabSwitches,
    fullscreenExits: attempt.fullscreenExits,
    totalViolations,
    warning: totalViolations >= 3 && totalViolations < 5,
    flagged: attempt.flagged,
  });
});

app.post('/api/tests/:attemptId/submit', async (req, res) => {
  const { answers = {}, forceTimeout = false } = req.body as {
    answers?: Record<string, number>;
    forceTimeout?: boolean;
  };
  const db = loadDB();
  const attempt = db.attempts.find((a) => a.id === req.params.attemptId);
  if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });

  if (attempt.submittedAt) {
    return res.status(400).json({ error: 'Attempt already submitted.' });
  }

  const now = Date.now();
  const GRACE_MS = 15000;
  if (!forceTimeout && now > attempt.deadlineAt + GRACE_MS) {
    return res.status(400).json({ error: 'Submission rejected: server deadline exceeded.' });
  }

  let score = 0;
  const topicBreakdown: Record<string, { correct: number; total: number }> = {};
  const review = attempt.questionIds.map((qid) => {
    const q = SERVER_QUESTIONS.find((item) => item.id === qid)!;
    const correctIdx = attempt.answerKey[qid];
    const opts = attempt.optionMap?.[qid] || q.options;
    const userChoice = answers[qid] ?? -1;
    const isCorrect = userChoice === correctIdx;
    if (isCorrect) score += 1;

    const topicKey = `${q.subject} · ${q.unit}`;
    if (!topicBreakdown[topicKey]) topicBreakdown[topicKey] = { correct: 0, total: 0 };
    topicBreakdown[topicKey].total += 1;
    if (isCorrect) topicBreakdown[topicKey].correct += 1;

    // Retrieve surrounding notes for this question's topic (used especially for wrong answers)
    const { chunks: relatedChunks } = retrieveRelevantChunks(`${q.subject} ${q.unit} ${q.question}`, 2);

    return {
      id: q.id,
      subject: q.subject,
      unit: q.unit,
      question: q.question,
      isCorrect,
      userChoice,
      correctIdx,
      userChoiceText: userChoice >= 0 ? opts[userChoice] : 'Not answered',
      correctText: opts[correctIdx] ?? q.options[q.correctIndex],
      explanation: q.explanation,
      citation: q.citation,
      relatedNotes: relatedChunks.map((c) => ({
        id: c.id,
        subject: c.subject,
        unit: c.unit,
        citation: c.citation,
        content: c.content,
      })),
    };
  });

  const xpEarned = attempt.flagged ? 0 : score * 25 + (attempt.testType === 'daily' ? 50 : 15);
  attempt.submittedAt = now;
  attempt.score = score;
  attempt.xpEarned = xpEarned;
  attempt.topicBreakdown = topicBreakdown;
  attempt.timePerQuestionSec = Math.max(1, Math.round((now - attempt.startedAt) / 1000 / attempt.totalQuestions));

  const user = db.users[attempt.userId];
  if (user && !attempt.flagged) {
    user.xp += xpEarned;
    const today = new Date().toISOString().slice(0, 10);
    if (attempt.testType === 'daily' && !user.dailyCompletedDates.includes(today)) {
      user.dailyCompletedDates.push(today);
      user.streak += 1;
      user.lastDailyDate = today;
    }
  }

  await saveDBAsync(db);

  const weakTopics = Object.entries(topicBreakdown)
    .filter(([, v]) => v.correct / v.total < 0.7)
    .map(([topic]) => topic);

  res.json({
    attemptId: attempt.id,
    score,
    totalQuestions: attempt.totalQuestions,
    accuracy: Math.round((score / attempt.totalQuestions) * 100),
    xpEarned,
    flagged: attempt.flagged,
    topicBreakdown,
    weakTopics,
    timePerQuestionSec: attempt.timePerQuestionSec,
    review,
  });
});

app.get('/api/daily-challenge', (req, res) => {
  const user = getReqUser(req);
  const today = new Date().toISOString().slice(0, 10);
  res.json({
    date: today,
    completedToday: user.dailyCompletedDates.includes(today),
    streak: user.streak,
    questionCount: 5,
    durationSec: 600,
  });
});

app.post('/api/tests/explain-mistake', async (req, res) => {
  const { question, userChoiceText, correctText, subject, unit, relatedNotes = [] } = req.body as {
    question: string;
    userChoiceText: string;
    correctText: string;
    subject: string;
    unit: string;
    relatedNotes?: { citation: string; content: string }[];
  };

  if (!question) return res.status(400).json({ error: 'question is required' });

  const notesCtx =
    relatedNotes.length > 0
      ? relatedNotes.map((n) => `[${n.citation}]: ${n.content}`).join('\n\n')
      : retrieveRelevantChunks(`${subject} ${unit} ${question}`, 2)
          .chunks.map((c) => `[${c.citation}]: ${c.content}`)
          .join('\n\n');

  if (ai) {
    const prompt = `You are FLOW AI helping a student understand a quiz mistake in plain, everyday human language.
NEVER use LaTeX, dollar signs, or robotic math symbols — explain it like a helpful friend talking face to face.
Subject: ${subject} (${unit})
Question: ${question}
Student's wrong answer: ${userChoiceText}
Correct answer: ${correctText}

Surrounding notes from their study material:
${notesCtx || 'No specific chunk matched.'}

Explain clearly in 3 short parts:
1. **Why your answer was off:** briefly explain in simple words why "${userChoiceText}" doesn't fit.
2. **Why "${correctText}" is right:** clear, intuitive explanation anyone can grasp.
3. **From your notes:** summarize the key idea from the surrounding notes to remember for the exam.`;

    for (const model of MODEL_CHAIN) {
      try {
        const response = await ai.models.generateContent({ model, contents: prompt });
        return res.json({ explanation: response.text || '' });
      } catch {
        // try next model
      }
    }
  }

  return res.json({
    explanation: `**Why "${correctText}" is right:** ${notesCtx || 'Review this concept in your notes for full exam clarity.'}`,
  });
});

/* ─────────────────────────── 6. Community ─────────────────────────── */
app.get('/api/posts', (req, res) => {
  const { channel } = req.query as { channel?: string };
  const db = loadDB();
  const posts = channel && channel !== 'all'
    ? db.posts.filter((p) => p.channel === channel)
    : db.posts;
  res.json({ posts });
});

app.post('/api/posts', async (req, res) => {
  const user = getReqUser(req);
  const { channel = 'general', postType = 'doubt', title, body, tag = 'Discussion' } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'Title and body are required.' });

  const db = loadDB();
  const post: StoredPost = {
    id: `post-${Date.now()}`,
    channel,
    postType,
    author: user.name,
    branch: user.branch,
    semester: user.semester,
    section: user.section,
    title,
    body,
    tag,
    upvotedBy: [],
    comments: [],
    reportedBy: [],
    createdAt: new Date().toISOString(),
  };
  db.posts.unshift(post);
  await saveDBAsync(db);
  res.json({ post });
});

app.post('/api/posts/:id/upvote', async (req, res) => {
  const user = getReqUser(req);
  const db = loadDB();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });

  const idx = post.upvotedBy.indexOf(user.userId);
  if (idx === -1) post.upvotedBy.push(user.userId);
  else post.upvotedBy.splice(idx, 1);

  await saveDBAsync(db);
  res.json({ upvotes: post.upvotedBy.length, upvoted: idx === -1 });
});

app.post('/api/posts/:id/comments', async (req, res) => {
  const user = getReqUser(req);
  const { content } = req.body as { content?: string };
  if (!content?.trim()) return res.status(400).json({ error: 'Comment content required.' });

  const db = loadDB();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });

  const comment = {
    id: `c-${Date.now()}`,
    author: user.name,
    role: 'Student' as const,
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };
  post.comments.push(comment);
  await saveDBAsync(db);
  res.json({ comment, post });
});

app.post('/api/posts/:id/ask-flow', async (req, res) => {
  const db = loadDB();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });

  const query = `${post.title}. ${post.body}`;
  const { chunks } = retrieveRelevantChunks(query, 2);
  let reply = '';

  if (ai) {
    try {
      const ctx = chunks.map((c) => `[${c.citation}]: ${c.content}`).join('\n');
      const prompt = `Answer this student community doubt concisely (under 100 words) for a UTU exam.\n${ctx ? `Context:\n${ctx}\n` : ''}Doubt: ${query}`;
      const r = await ai.models.generateContent({ model: MODEL_CHAIN[0], contents: prompt });
      reply = r.text || '';
    } catch {
      reply = '';
    }
  }

  if (!reply) {
    reply = chunks[0]
      ? `${chunks[0].content} [${chunks[0].citation}]`
      : 'Break this down by definition, key properties, and a short UTU exam diagram/example for full credit.';
  }

  const comment = {
    id: `c-ai-${Date.now()}`,
    author: 'FLOW AI',
    role: 'FLOW AI' as const,
    content: reply,
    createdAt: new Date().toISOString(),
  };
  post.comments.push(comment);
  await saveDBAsync(db);
  res.json({ comment, post });
});

app.post('/api/posts/:id/report', (req, res) => {
  const user = getReqUser(req);
  const db = loadDB();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  if (!post.reportedBy.includes(user.userId)) post.reportedBy.push(user.userId);
  saveDB(db);
  res.json({ reportedCount: post.reportedBy.length });
});

/* ─────────────────────────── 7. Leaderboard & 8. Personal Stats ─────────────────────────── */
app.get('/api/leaderboard', (req, res) => {
  const user = getReqUser(req);
  const { scope = 'global' } = req.query as { scope?: string };
  const db = loadDB();

  let entries = Object.values(db.users);
  if (scope === 'branch') entries = entries.filter((u) => u.branch === user.branch);
  if (scope === 'section') entries = entries.filter((u) => u.section === user.section);

  const sorted = entries
    .sort((a, b) => b.xp - a.xp)
    .map((u, idx, arr) => ({
      ...u,
      rank: idx + 1,
      xpToNextRank: idx === 0 ? 0 : arr[idx - 1].xp - u.xp + 1,
      isCurrentUser: u.userId === user.userId,
    }));

  res.json({ leaderboard: sorted });
});

app.get('/api/stats', (req, res) => {
  const user = getReqUser(req);
  const db = loadDB();
  const userAttempts = db.attempts.filter((a) => a.userId === user.userId && a.submittedAt !== undefined);

  const totalTests = userAttempts.length;
  const avgAccuracy =
    totalTests > 0
      ? Math.round(
          userAttempts.reduce((acc, a) => acc + ((a.score || 0) / a.totalQuestions) * 100, 0) / totalTests
        )
      : 0;

  const subjectStats: Record<string, { correct: number; total: number }> = {};
  for (const att of userAttempts) {
    for (const [topic, data] of Object.entries(att.topicBreakdown || {})) {
      const subj = topic.split(' · ')[0];
      if (!subjectStats[subj]) subjectStats[subj] = { correct: 0, total: 0 };
      subjectStats[subj].correct += data.correct;
      subjectStats[subj].total += data.total;
    }
  }

  const subjectReadiness = Object.entries(subjectStats).map(([subj, s]) => ({
    subject: subj,
    readiness: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
    attempts: s.total,
  }));

  const studyTonight = db.questions
    .filter((q) => q.probability === 'High')
    .slice(0, 3)
    .map((q) => ({
      subject: q.subject,
      unit: q.unit,
      topic: q.text,
      probability: q.probability,
      years: q.yearsAppeared,
    }));

  const sortedUsers = Object.values(db.users).sort((a, b) => b.xp - a.xp);
  const rank = sortedUsers.findIndex((u) => u.userId === user.userId) + 1 || 1;

  res.json({
    xp: user.xp,
    rank,
    streak: user.streak,
    testsTaken: totalTests,
    avgAccuracy,
    subjectReadiness,
    recentAttempts: userAttempts.slice(0, 5),
    studyTonight,
  });
});

/* ─────────────────────────── 10. Custom ML ─────────────────────────── */
app.get('/api/ml/importance', (_req, res) => {
  const ranked = KNOWLEDGE_CORPUS.map((item) => {
    const ml = predictImportance(item.yearsAppeared, item.marksWeight);
    return { id: item.id, subject: item.subject, unit: item.unit, citation: item.citation, ...ml };
  }).sort((a, b) => b.score - a.score);
  res.json({ items: ranked });
});

app.post('/api/ml/classify-question', (req, res) => {
  const { question } = req.body as { question?: string };
  if (!question) return res.status(400).json({ error: 'question is required' });
  return res.json(classifyQuestionUnit(question));
});

// Serve production Vite build (for Render / single-service deploy)
if (!process.env.VERCEL) {
  const distDir = path.resolve(_dirname, '..', 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path === '/health') return next();
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`FLOW API + ML server running at http://localhost:${PORT}`);
  });
}

export default app;
