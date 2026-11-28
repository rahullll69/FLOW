import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { supabaseAdmin } from './supabaseAdmin';

const _dirname =
  typeof import.meta?.url === 'string'
    ? path.dirname(fileURLToPath(import.meta.url))
    : process.cwd();
const DB_PATH = process.env.VERCEL
  ? '/tmp/flow_db.json'
  : path.resolve(_dirname, '..', 'uploads', 'flow_db.json');

export interface StoredNote {
  id: string;
  slug: string;
  kind: 'pyq' | 'note';
  code: string;
  subject: string;
  unit: string;
  branch: string;
  year?: string;
  semester: string;
  title: string;
  years?: string[];
  marks?: string;
  probability?: string;
  author: string;
  pages: number;
  verified: boolean;
  visibility: 'private' | 'pending' | 'approved';
  excerpt: string;
  extractedText: string;
  keyPoints: string[];
  citation: string;
  fileUrl?: string;
  fileName?: string;
  mimeType?: string;
  chunksCount: number;
  ocrUsed?: boolean;
  uploadedBy: string;
  createdAt: string;
}

export interface ExtractedQuestion {
  id: string;
  subject: string;
  unit: string;
  section: 'A' | 'B' | 'C';
  marks: number;
  year: string;
  text: string;
  yearsAppeared: string[];
  probability: 'High' | 'Medium' | 'Low';
  probabilityScore: number;
  source: 'pyq' | 'ai';
  citation: string;
}

export interface ServerTestAttempt {
  id: string;
  userId: string;
  userName: string;
  testType: 'practice' | 'topic' | 'mock' | 'daily' | 'sample-paper';
  subject: string;
  difficulty: string;
  questionIds: string[];
  /** Stored server-side only; never sent before submit */
  answerKey: Record<string, number>;
  optionMap?: Record<string, string[]>;
  startedAt: number;
  deadlineAt: number;
  submittedAt?: number;
  tabSwitches: number;
  fullscreenExits: number;
  flagged: boolean;
  score?: number;
  totalQuestions: number;
  xpEarned?: number;
  topicBreakdown?: Record<string, { correct: number; total: number }>;
  timePerQuestionSec?: number;
}

export interface CommunityComment {
  id: string;
  author: string;
  role: 'Student' | 'CR' | 'FLOW AI';
  content: string;
  createdAt: string;
}

export interface StoredPost {
  id: string;
  channel: 'general' | 'doubts' | 'notes' | 'announcements';
  postType: 'doubt' | 'note' | 'announcement';
  author: string;
  branch: string;
  semester: string;
  section: string;
  title: string;
  body: string;
  tag: string;
  upvotedBy: string[];
  comments: CommunityComment[];
  reportedBy: string[];
  attachedNoteId?: string;
  createdAt: string;
}

export interface UserStatsRecord {
  userId: string;
  name: string;
  branch: string;
  semester: string;
  section: string;
  xp: number;
  streak: number;
  lastDailyDate?: string;
  dailyCompletedDates: string[];
}

export interface FlowDatabase {
  notes: StoredNote[];
  questions: ExtractedQuestion[];
  attempts: ServerTestAttempt[];
  posts: StoredPost[];
  users: Record<string, UserStatsRecord>;
  dailyChallenge: {
    date: string;
    questionIds: string[];
  } | null;
}

const DEFAULT_DB: FlowDatabase = {
  notes: [],
  questions: [],
  attempts: [],
  posts: [],
  users: {},
  dailyChallenge: null,
};

/* ── Supabase persistence (async, non-blocking) ── */

let _initDone = false;
let _initPromise: Promise<void> | null = null;

async function _hydrateFromSupabase(): Promise<void> {
  if (!supabaseAdmin || _initDone) return;
  try {
    const { data, error } = await supabaseAdmin
      .from('flow_store')
      .select('data')
      .eq('id', 'main')
      .single();
    if (!error && data?.data) {
      const dir = path.dirname(DB_PATH);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(DB_PATH, JSON.stringify(data.data, null, 2));
      console.log('✓ DB hydrated from Supabase flow_store');
    }
  } catch (err: any) {
    console.warn('Supabase flow_store fetch skipped:', err.message || err);
  }
  _initDone = true;
}

/** Await once per cold-start before handling the first request. */
export function ensureInit(): Promise<void> {
  if (!_initPromise) _initPromise = _hydrateFromSupabase();
  return _initPromise;
}

/** Fire-and-forget save to Supabase (called after every saveDB). */
async function _persistToSupabase(db: FlowDatabase): Promise<void> {
  if (!supabaseAdmin) return;
  try {
    const { error } = await supabaseAdmin
      .from('flow_store')
      .upsert({ id: 'main', data: db as any, updated_at: new Date().toISOString() });
    if (error) console.error('Supabase persist error:', error.message);
  } catch (err: any) {
    console.error('Supabase persist exception:', err.message || err);
  }
}

/* ── Sync local read/write (backed by /tmp on Vercel) ── */

export function loadDB(): FlowDatabase {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2));
      return structuredClone(DEFAULT_DB);
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<FlowDatabase>;
    return {
      notes: parsed.notes ?? [],
      questions: parsed.questions ?? DEFAULT_DB.questions,
      attempts: parsed.attempts ?? [],
      posts: parsed.posts ?? DEFAULT_DB.posts,
      users: parsed.users ?? DEFAULT_DB.users,
      dailyChallenge: parsed.dailyChallenge ?? null,
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

export function saveDB(db: FlowDatabase): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  void _persistToSupabase(db);
}

/** Awaitable saveDB for serverless handlers so writes finish before response closes. */
export async function saveDBAsync(db: FlowDatabase): Promise<void> {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  await _persistToSupabase(db);
}
