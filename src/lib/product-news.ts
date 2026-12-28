import { createClient } from '@/lib/supabase/server';

export type ProductNewsAudience = 'public' | 'console' | 'both';

export interface ProductNewsItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  version_tag: string | null;
  audience: ProductNewsAudience;
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export const PRODUCT_NEWS_CATEGORIES = [
  'Release',
  'SDK',
  'API',
  'Webhooks',
  'Cloud',
  'App',
  'Database',
  'Blockchain',
  'Marketing',
  'Security',
  'Infrastructure',
  'AI & Automation',
  'POS & Hardware',
] as const;

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export async function getPublishedProductNews(options: {
  surface: 'public' | 'console';
  category?: string;
  q?: string;
}): Promise<ProductNewsItem[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  let query = supabase
    .from('product_news')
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
    console.error('getPublishedProductNews error:', error.message);
    return [];
  }
  return (data ?? []) as ProductNewsItem[];
}

export async function getProductNewsBySlug(
  slug: string,
  surface: 'public' | 'console'
): Promise<ProductNewsItem | null> {
  const supabase = await createClient();
  const allowedAudiences =
    surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  const { data, error } = await supabase
    .from('product_news')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .maybeSingle();

  if (error) {
    console.error('getProductNewsBySlug error:', error.message);
    return null;
  }
  return (data as ProductNewsItem) ?? null;
}

export async function getAllProductNewsAdmin(): Promise<ProductNewsItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('product_news')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('getAllProductNewsAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as ProductNewsItem[];
}

export async function getProductNewsByIdAdmin(
  id: string
): Promise<ProductNewsItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('product_news')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getProductNewsByIdAdmin error:', error.message);
    return null;
  }
  return (data as ProductNewsItem) ?? null;
}