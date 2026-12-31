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

export interface ChangelogBatchResult {
  items: ChangelogEntry[];
  totalCount: number;
  hasMore: boolean;
}

export function getAllowedChangelogAudiences(
  surface: 'public' | 'console' | 'developer'
): ChangelogAudience[] {
  if (surface === 'developer') return ['developer', 'both'];
  if (surface === 'console') return ['console', 'both'];
  return ['public', 'both'];
}

export interface PaginatedChangelogAdminResult {
  items: ChangelogEntry[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getAllChangelogAdminPaginated(options?: {
  page?: number;
  pageSize?: number;
  q?: string;
  category?: string;
  status?: 'all' | 'published' | 'draft';
}): Promise<PaginatedChangelogAdminResult> {
  const supabase = await createClient();

  const pageSize =
    options?.pageSize && options.pageSize > 0
      ? Math.min(options.pageSize, 100)
      : 20;
  const requestedPage =
    options?.page && options.page > 0 ? Math.floor(options.page) : 1;

  let query = supabase
    .from('changelog_entries')
    .select('*', { count: 'exact' })
    .order('release_date', { ascending: false })
    .order('updated_at', { ascending: false });

  if (options?.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }

  if (options?.status === 'published') {
    query = query.eq('is_published', true);
  } else if (options?.status === 'draft') {
    query = query.eq('is_published', false);
  }

  const term = sanitizeChangelogQuery(options?.q);
  if (term) {
    query = query.or(
      `title.ilike.%${term}%,version_tag.ilike.%${term}%,excerpt.ilike.%${term}%`
    );
  }

  const from = (requestedPage - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) {
    console.error('getAllChangelogAdminPaginated error:', error.message);
    return {
      items: [],
      totalCount: 0,
      page: 1,
      pageSize,
      totalPages: 1,
    };
  }

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return {
    items: (data ?? []) as ChangelogEntry[],
    totalCount,
    page: requestedPage,
    pageSize,
    totalPages,
  };
}

export function sanitizeChangelogQuery(q?: string): string {
  if (!q) return '';
  return q.trim().replace(/[^a-zA-Z0-9\s.\-_]/g, '').slice(0, 120);
}

export async function getPublishedChangelogEntries(options: {
  surface: 'public' | 'console' | 'developer';
  category?: string;
  q?: string;
  offset?: number;
  limit?: number;
}): Promise<ChangelogBatchResult> {
  const supabase = await createClient();
  const allowedAudiences = getAllowedChangelogAudiences(options.surface);

  const limit =
    options.limit && options.limit > 0 ? Math.min(options.limit, 50) : 15;
  const offset =
    options.offset && options.offset >= 0 ? Math.floor(options.offset) : 0;

  let query = supabase
    .from('changelog_entries')
    .select('*', { count: 'exact' })
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .order('release_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (options.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }

  const term = sanitizeChangelogQuery(options.q);
  if (term) {
    query = query.or(
      `title.ilike.%${term}%,version_tag.ilike.%${term}%,excerpt.ilike.%${term}%`
    );
  }

  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;
  if (error) {
    console.error('getPublishedChangelogEntries error:', error.message);
    return { items: [], totalCount: 0, hasMore: false };
  }

  const items = (data ?? []) as ChangelogEntry[];
  const totalCount = count ?? items.length;
  const hasMore = offset + items.length < totalCount;

  return { items, totalCount, hasMore };
}