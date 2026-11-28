import { supabase, isSupabaseConfigured } from './supabase';
import { getLocalUser } from './flowService';

/**
 * Centralized API helper that attaches the current Supabase JWT (or demo user headers)
 * to all backend requests.
 */
export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (supabase && isSupabaseConfigured) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const localUser = getLocalUser();
  if (localUser) {
    headers.set('x-flow-user-id', localUser.id || localUser.email || 'demo-student');
    headers.set('x-flow-user-name', localUser.name || 'Demo Student');
    headers.set('x-flow-branch', localUser.branch || 'B.Tech CSE');
    headers.set('x-flow-semester', localUser.semester || 'Sem 5');
    headers.set('x-flow-section', localUser.section || 'CSE-5-A');
  }

  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    const errText = await res.text();
    let msg = errText;
    try {
      const parsed = JSON.parse(errText);
      msg = parsed.error || parsed.message || errText;
    } catch {
      // plain text
    }
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}
