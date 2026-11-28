import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = process.env.VERCEL
  ? '/tmp/flow_db.json'
  : path.resolve(__dirname, '..', 'uploads', 'flow_db.json');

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
}
