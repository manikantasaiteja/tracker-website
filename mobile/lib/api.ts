import { supabase } from './supabase';
import { API_BASE_URL, JobApplication, ApplicationStatus } from './types';

// ── Applications ──────────────────────────────────────────────

export async function getApplications(): Promise<JobApplication[]> {
  const { data, error } = await supabase
    .from('job_applications')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createApplication(
  app: Omit<JobApplication, 'id' | 'user_id' | 'created_at' | 'updated_at'>
) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('job_applications')
    .insert({ ...app, user_id: user.id })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateApplication(id: string, updates: Partial<JobApplication>) {
  const { data, error } = await supabase
    .from('job_applications')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteApplication(id: string) {
  const { error } = await supabase
    .from('job_applications')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// ── AI Tools (calls the existing Next.js API) ─────────────────

export async function callAI(prompt: string, type: string): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');

  const res = await fetch(`${API_BASE_URL}/api/ai/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ prompt, type }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? `AI request failed (${res.status})`);
  }

  const json = await res.json();
  return json.result ?? json.text ?? '';
}
