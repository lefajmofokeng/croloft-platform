import { createClient } from '@/lib/supabase/server';

export type DeveloperBlogAudience = 'public' | 'developer' | 'both';

export interface DeveloperBlogPost {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  author_name: string;
  category: string;
  audience: DeveloperBlogAudience;
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export const DEVELOPER_BLOG_CATEGORIES = [
  'Engineering',
  'APIs & Webhooks',
  'SDKs',
  'Architecture',
  'Cloud & DevOps',
  'Security',
  'Databases',
  'AI & Automation',
  'Releases',
] as const;

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export async function getPublishedDeveloperBlogPosts(options: {
  surface: 'public' | 'developer';
  category?: string;
  q?: string;
}): Promise<DeveloperBlogPost[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'developer' ? ['developer', 'both'] : ['public', 'both'];

  let query = supabase
    .from('developer_blog_posts')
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
    console.error('getPublishedDeveloperBlogPosts error:', error.message);
    return [];
  }
  return (data ?? []) as DeveloperBlogPost[];
}

export async function getDeveloperBlogPostBySlug(
  slug: string,
  surface: 'public' | 'developer'
): Promise<DeveloperBlogPost | null> {
  const supabase = await createClient();
  const allowedAudiences =
    surface === 'developer' ? ['developer', 'both'] : ['public', 'both'];

  const { data, error } = await supabase
    .from('developer_blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .maybeSingle();

  if (error) {
    console.error('getDeveloperBlogPostBySlug error:', error.message);
    return null;
  }
  return (data as DeveloperBlogPost) ?? null;
}

export async function getAllDeveloperBlogAdmin(): Promise<DeveloperBlogPost[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('developer_blog_posts')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('getAllDeveloperBlogAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as DeveloperBlogPost[];
}

export async function getDeveloperBlogByIdAdmin(
  id: string
): Promise<DeveloperBlogPost | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('developer_blog_posts')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getDeveloperBlogByIdAdmin error:', error.message);
    return null;
  }
  return (data as DeveloperBlogPost) ?? null;
}