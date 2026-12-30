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

export interface PaginatedDeveloperBlogPosts {
  items: DeveloperBlogPost[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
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
  page?: number;
  pageSize?: number;
}): Promise<PaginatedDeveloperBlogPosts> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'developer' ? ['developer', 'both'] : ['public', 'both'];

  const pageSize =
    options.pageSize && options.pageSize > 0
      ? Math.min(options.pageSize, 100)
      : 12;
  const requestedPage =
    options.page && options.page > 0 ? Math.floor(options.page) : 1;

  let query = supabase
    .from('developer_blog_posts')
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
    console.error('getPublishedDeveloperBlogPosts error:', error.message);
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
    items: (data ?? []) as DeveloperBlogPost[],
    totalCount,
    page: requestedPage,
    pageSize,
    totalPages,
  };
}

export async function getRelatedDeveloperBlogPosts(options: {
  postId: string;
  category: string;
  surface: 'public' | 'developer';
  limit?: number;
}): Promise<DeveloperBlogPost[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'developer' ? ['developer', 'both'] : ['public', 'both'];
  const limit = options.limit ?? 4;

  const { data, error } = await supabase
    .from('developer_blog_posts')
    .select('*')
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .neq('id', options.postId)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(24);

  if (error) {
    console.error('getRelatedDeveloperBlogPosts error:', error.message);
    return [];
  }

  const candidates = (data ?? []) as DeveloperBlogPost[];
  const sameCategory = candidates.filter(
    (post) => post.category === options.category
  );
  const others = candidates.filter(
    (post) => post.category !== options.category
  );

  return [...sameCategory, ...others].slice(0, limit);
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

export async function getAllDeveloperBlogAdminPaginated(options?: {
  page?: number;
  pageSize?: number;
  q?: string;
  category?: string;
  status?: 'all' | 'published' | 'draft';
}): Promise<PaginatedDeveloperBlogPosts> {
  const supabase = await createClient();

  const pageSize =
    options?.pageSize && options.pageSize > 0
      ? Math.min(options.pageSize, 100)
      : 20;
  const requestedPage =
    options?.page && options.page > 0 ? Math.floor(options.page) : 1;

  let query = supabase
    .from('developer_blog_posts')
    .select('*', { count: 'exact' })
    .order('updated_at', { ascending: false });

  if (options?.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }

  if (options?.status === 'published') {
    query = query.eq('is_published', true);
  } else if (options?.status === 'draft') {
    query = query.eq('is_published', false);
  }

  if (options?.q && options.q.trim()) {
    const term = options.q.trim().replace(/[%_,]/g, '');
    query = query.or(
      `title.ilike.%${term}%,author_name.ilike.%${term}%,summary.ilike.%${term}%`
    );
  }

  const from = (requestedPage - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) {
    console.error('getAllDeveloperBlogAdminPaginated error:', error.message);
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
    items: (data ?? []) as DeveloperBlogPost[],
    totalCount,
    page: requestedPage,
    pageSize,
    totalPages,
  };
}