export type ChangelogAudience = 'public' | 'console' | 'developer' | 'both';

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