import { createClient } from '@/lib/supabase/server';

export type LearnAudience = 'public' | 'console' | 'both';

export interface LearnArticleItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  author_name: string;
  category: string;
  audience: LearnAudience;
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export const LEARN_CATEGORIES = [
  'AI',
  'Web Development',
  'App Development',
  'Cloud',
  'Cybersecurity',
  'Blockchain',
  'Crypto',
  'Finance',
  'Retail',
  'Education',
  'DevOps',
  'Databases',
  'APIs & Webhooks',
  'UI/UX',
  'Automation',
  'Hardware & POS',
] as const;

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export interface PaginatedLearnArticles {
  items: LearnArticleItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getPublishedLearnArticles(options: {
  surface: 'public' | 'console';
  category?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedLearnArticles> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  const pageSize =
    options.pageSize && options.pageSize > 0
      ? Math.min(options.pageSize, 100)
      : 12;
  const requestedPage =
    options.page && options.page > 0 ? Math.floor(options.page) : 1;

  let query = supabase
    .from('learn_articles')
    .select('*', { count: 'exact' })
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false, nullsFirst: false });

  if (options.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }

  if (options.q && options.q.trim()) {
    const term = options.q.trim().replace(/[%_,]/g, '');
    query = query.or(
      `title.ilike.%${term}%,summary.ilike.%${term}%,author_name.ilike.%${term}%`
    );
  }

  const from = (requestedPage - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) {
    console.error('getPublishedLearnArticles error:', error.message);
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
    items: (data ?? []) as LearnArticleItem[],
    totalCount,
    page: requestedPage,
    pageSize,
    totalPages,
  };
}
export async function getLearnArticleBySlug(
  slug: string,
  surface: 'public' | 'console'
): Promise<LearnArticleItem | null> {
  const supabase = await createClient();
  const allowedAudiences =
    surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  const { data, error } = await supabase
    .from('learn_articles')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .maybeSingle();

  if (error) {
    console.error('getLearnArticleBySlug error:', error.message);
    return null;
  }
  return (data as LearnArticleItem) ?? null;
}

export async function getRelatedLearnArticles(options: {
  articleId: string;
  category: string;
  surface: 'public' | 'console';
  limit?: number;
}): Promise<LearnArticleItem[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'console' ? ['console', 'both'] : ['public', 'both'];
  const limit = options.limit ?? 4;

  const { data, error } = await supabase
    .from('learn_articles')
    .select('*')
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .neq('id', options.articleId)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(24);

  if (error) {
    console.error('getRelatedLearnArticles error:', error.message);
    return [];
  }

  const candidates = (data ?? []) as LearnArticleItem[];
  const sameCategory = candidates.filter(
    (item) => item.category === options.category
  );
  const otherArticles = candidates.filter(
    (item) => item.category !== options.category
  );

  return [...sameCategory, ...otherArticles].slice(0, limit);
}

export async function getAllLearnArticlesAdmin(): Promise<LearnArticleItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('learn_articles')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('getAllLearnArticlesAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as LearnArticleItem[];
}

export async function getLearnArticleByIdAdmin(
  id: string
): Promise<LearnArticleItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('learn_articles')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getLearnArticleByIdAdmin error:', error.message);
    return null;
  }
  return (data as LearnArticleItem) ?? null;
}