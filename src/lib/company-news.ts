import { createClient } from '@/lib/supabase/server';

export type CompanyNewsAudience = 'public' | 'console' | 'both';

export interface CompanyNewsItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  audience: CompanyNewsAudience;
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export const COMPANY_NEWS_CATEGORIES = [
  'News',
  'Partnership',
  'Milestones',
  'Product',
] as const;

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export async function getPublishedCompanyNews(options: {
  surface: 'public' | 'console';
  category?: string;
  q?: string;
}): Promise<CompanyNewsItem[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  let query = supabase
    .from('company_news')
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
    query = query.or(`title.ilike.%${term}%,summary.ilike.%${term}%`);
  }

  const { data, error } = await query;
  if (error) {
    console.error('getPublishedCompanyNews error:', error.message);
    return [];
  }
  return (data ?? []) as CompanyNewsItem[];
}

export async function getCompanyNewsBySlug(
  slug: string,
  surface: 'public' | 'console'
): Promise<CompanyNewsItem | null> {
  const supabase = await createClient();
  const allowedAudiences =
    surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  const { data, error } = await supabase
    .from('company_news')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .maybeSingle();

  if (error) {
    console.error('getCompanyNewsBySlug error:', error.message);
    return null;
  }
  return (data as CompanyNewsItem) ?? null;
}

export async function getAllCompanyNewsAdmin(): Promise<CompanyNewsItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('company_news')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('getAllCompanyNewsAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as CompanyNewsItem[];
}

export async function getCompanyNewsByIdAdmin(
  id: string
): Promise<CompanyNewsItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('company_news')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getCompanyNewsByIdAdmin error:', error.message);
    return null;
  }
  return (data as CompanyNewsItem) ?? null;
}