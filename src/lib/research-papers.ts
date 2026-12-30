import { createClient } from '@/lib/supabase/server';

export type ResearchAudience = 'public' | 'console' | 'both';

export interface ResearchPaperItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  author_name: string;
  category: string;
  publication_year: number | null;
  paper_url: string | null;
  audience: ResearchAudience;
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResearchPapers {
  items: ResearchPaperItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const RESEARCH_CATEGORIES = [
  'Applied AI',
  'Distributed Systems',
  'Cloud Architecture',
  'Cybersecurity & Zero Trust',
  'Blockchain & Consensus',
  'FinTech & Payments',
  'Retail & Commerce Ops',
  'EdTech & Learning Systems',
  'Data Engineering',
  'Human-Computer Interaction',
  'Edge & IoT',
  'Policy & Governance',
] as const;

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export async function getPublishedResearchPapers(options: {
  surface: 'public' | 'console';
  category?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResearchPapers> {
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
    .from('research_papers')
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
    console.error('getPublishedResearchPapers error:', error.message);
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
    items: (data ?? []) as ResearchPaperItem[],
    totalCount,
    page: requestedPage,
    pageSize,
    totalPages,
  };
}

export async function getRelatedResearchPapers(options: {
  paperId: string;
  category: string;
  surface: 'public' | 'console';
  limit?: number;
}): Promise<ResearchPaperItem[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'console' ? ['console', 'both'] : ['public', 'both'];
  const limit = options.limit ?? 4;

  const { data, error } = await supabase
    .from('research_papers')
    .select('*')
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .neq('id', options.paperId)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(24);

  if (error) {
    console.error('getRelatedResearchPapers error:', error.message);
    return [];
  }

  const candidates = (data ?? []) as ResearchPaperItem[];
  const sameCategory = candidates.filter(
    (item) => item.category === options.category
  );
  const otherPapers = candidates.filter(
    (item) => item.category !== options.category
  );

  return [...sameCategory, ...otherPapers].slice(0, limit);
}

export async function getResearchPaperBySlug(
  slug: string,
  surface: 'public' | 'console'
): Promise<ResearchPaperItem | null> {
  const supabase = await createClient();
  const allowedAudiences =
    surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  const { data, error } = await supabase
    .from('research_papers')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .maybeSingle();

  if (error) {
    console.error('getResearchPaperBySlug error:', error.message);
    return null;
  }
  return (data as ResearchPaperItem) ?? null;
}

export async function getAllResearchPapersAdmin(): Promise<ResearchPaperItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('research_papers')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('getAllResearchPapersAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as ResearchPaperItem[];
}

export async function getResearchPaperByIdAdmin(
  id: string
): Promise<ResearchPaperItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('research_papers')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getResearchPaperByIdAdmin error:', error.message);
    return null;
  }
  return (data as ResearchPaperItem) ?? null;
}