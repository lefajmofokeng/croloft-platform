import { createClient } from '@/lib/supabase/server';

export type ChangelogAudience = 'public' | 'console' | 'both';

export interface ChangelogEntry {
  id: string;
  slug: string;
  title: string;
  version_tag: string;
  excerpt: string;
  release_date: string; // YYYY-MM-DD
  category: string;
  audience: ChangelogAudience;
  new_features: string | null;
  improvements: string | null;
  bug_fixes: string | null;
  whats_new: string | null;
  what_changed: string | null;
  who_it_affected: string | null;
  why_it_matters: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export const CHANGELOG_CATEGORIES = [
  'Release',
  'Platform',
  'Console',
  'API',
  'Webhooks',
  'Security',
  'POS',
] as const;

export function slugifyChangelog(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function formatChangelogDate(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-ZA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export async function getPublishedChangelogEntries(options: {
  surface: 'public' | 'console';
  category?: string;
  q?: string;
}): Promise<ChangelogEntry[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  let query = supabase
    .from('changelog_entries')
    .select('*')
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .order('release_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (options.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }

  if (options.q && options.q.trim()) {
    const term = options.q.trim().replace(/[%_,]/g, '');
    query = query.or(
      `title.ilike.%${term}%,version_tag.ilike.%${term}%,excerpt.ilike.%${term}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    console.error('getPublishedChangelogEntries error:', error.message);
    return [];
  }
  return (data ?? []) as ChangelogEntry[];
}

export async function getAllChangelogAdmin(): Promise<ChangelogEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('changelog_entries')
    .select('*')
    .order('release_date', { ascending: false })
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('getAllChangelogAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as ChangelogEntry[];
}

export async function getChangelogByIdAdmin(
  id: string
): Promise<ChangelogEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('changelog_entries')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getChangelogByIdAdmin error:', error.message);
    return null;
  }
  return (data as ChangelogEntry) ?? null;
}