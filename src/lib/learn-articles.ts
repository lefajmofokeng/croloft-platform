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

export async function getPublishedLearnArticles(options: {
  surface: 'public' | 'console';
  category?: string;
  q?: string;
}): Promise<LearnArticleItem[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  let query = supabase
    .from('learn_articles')
    .select('*')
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

  const { data, error } = await query;
  if (error) {
    console.error('getPublishedLearnArticles error:', error.message);
    return [];
  }
  return (data ?? []) as LearnArticleItem[];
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