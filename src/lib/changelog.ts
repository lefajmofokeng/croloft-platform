import { createClient } from '@/lib/supabase/server';
import {
  CHANGELOG_CATEGORIES,
  formatChangelogDate,
  slugifyChangelog,
  type ChangelogAudience,
  type ChangelogEntry,
} from './changelog-shared';

export {
  CHANGELOG_CATEGORIES,
  formatChangelogDate,
  slugifyChangelog,
  type ChangelogAudience,
  type ChangelogEntry,
};

export async function getPublishedChangelogEntries(options: {
  surface: 'public' | 'console' | 'developer';
  category?: string;
  q?: string;
}): Promise<ChangelogEntry[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'developer'
      ? ['developer', 'both']
      : options.surface === 'console'
        ? ['console', 'both']
        : ['public', 'both'];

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