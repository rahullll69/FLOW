import { supabase, isSupabaseConfigured } from './supabase';
import { LIBRARY_ITEMS, LibraryItem, SAMPLE_LEADERBOARD } from '../data/flowData';

export interface UserSession {
  id?: string;
  name: string;
  email: string;
  branch: string;
  semester: string;
  section: string;
}

export function getLocalUser(): UserSession | null {
  try {
    const raw = localStorage.getItem('flow_user');
    return raw ? (JSON.parse(raw) as UserSession) : null;
  } catch {
    return null;
  }
}

export function setLocalUser(user: UserSession | null) {
  if (!user) {
    localStorage.removeItem('flow_user');
  } else {
    localStorage.setItem('flow_user', JSON.stringify(user));
  }
}

/* ─── Auth ─── */
export async function signInWithEmail(email: string, password: string): Promise<{ user: UserSession | null; error?: string }> {
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { user: null, error: error.message };
    if (data.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      const session: UserSession = {
        id: data.user.id,
        name: profile?.name || email.split('@')[0],
        email,
        branch: profile?.branch || 'B.Tech AIML',
        semester: profile?.semester || 'Sem 1',
        section: profile?.section || 'AIML-1-A',
      };
      setLocalUser(session);
      return { user: session };
    }
  }

  // Fallback local session
  const fallback: UserSession = {
    name: email.split('@')[0],
    email,
    branch: 'B.Tech AIML',
    semester: 'Sem 1',
    section: 'AIML-1-A',
  };
  setLocalUser(fallback);
  return { user: fallback };
}

export async function signUpWithEmail(params: {
  name: string;
  email: string;
  password: string;
  branch: string;
  semester: string;
  sectionCode: string;
}): Promise<{ user: UserSession | null; error?: string }> {
  const fullSection = `AIML-${params.semester.split(' ')[1] || '1'}-${params.sectionCode}`;

  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: {
          name: params.name,
          branch: params.branch,
          semester: params.semester,
          section: fullSection,
        },
      },
    });
    if (error) return { user: null, error: error.message };
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        name: params.name,
        branch: params.branch,
        semester: params.semester,
        section: fullSection,
      });
      const session: UserSession = {
        id: data.user.id,
        name: params.name,
        email: params.email,
        branch: params.branch,
        semester: params.semester,
        section: fullSection,
      };
      setLocalUser(session);
      return { user: session };
    }
  }

  const fallback: UserSession = {
    name: params.name,
    email: params.email,
    branch: params.branch,
    semester: params.semester,
    section: fullSection,
  };
  setLocalUser(fallback);
  return { user: fallback };
}

export async function signOutUser() {
  if (supabase && isSupabaseConfigured) {
    await supabase.auth.signOut();
  }
  setLocalUser(null);
}

/* ─── Library (PYQs & Notes) ─── */
export async function fetchLibraryItems(): Promise<LibraryItem[]> {
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('library_items')
      .select('*')
      .eq('verified', true)
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      return data.map((row) => ({
        id: row.slug || row.id,
        kind: row.kind,
        code: row.code,
        subject: row.subject,
        unit: row.unit,
        title: row.title,
        years: row.years || undefined,
        marks: row.marks || undefined,
        probability: row.probability || undefined,
        author: row.author || undefined,
        pages: row.pages || 1,
        verified: row.verified,
        excerpt: row.excerpt || '',
        keyPoints: row.key_points || [],
        citation: row.citation || '',
      }));
    }
  }
  return [];
}

/* ─── Quiz Attempts ─── */
export async function saveQuizAttempt(params: {
  difficulty: string;
  score: number;
  totalQuestions: number;
  xpEarned: number;
  tabSwitches: number;
}) {
  const user = getLocalUser();
  if (supabase && isSupabaseConfigured && user?.id) {
    await supabase.from('quiz_attempts').insert({
      user_id: user.id,
      difficulty: params.difficulty,
      score: params.score,
      total_questions: params.totalQuestions,
      xp_earned: params.xpEarned,
      tab_switches: params.tabSwitches,
    });

    if (params.tabSwitches < 5) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('xp')
        .eq('id', user.id)
        .single();
      if (profile) {
        await supabase
          .from('profiles')
          .update({ xp: (profile.xp || 0) + params.xpEarned })
          .eq('id', user.id);
      }
    }
  }
}

/* ─── Leaderboard ─── */
export async function fetchLeaderboardTop() {
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, section, xp, streak, badge')
      .order('xp', { ascending: false })
      .limit(10);

    if (!error && data && data.length > 0) {
      return data.map((row, idx) => ({
        rank: idx + 1,
        name: row.name,
        section: row.section,
        xp: row.xp,
        streak: row.streak,
        badge: row.badge || 'Rising Star',
      }));
    }
  }
  return SAMPLE_LEADERBOARD;
}
