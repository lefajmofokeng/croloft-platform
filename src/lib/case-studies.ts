import { createClient } from '@/lib/supabase/server';

export type CaseStudyAudience = 'public' | 'console' | 'both';

export interface CaseStudyItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  client_name: string;
  industry: string;
  category: string;
  outcome_metric: string | null;
  audience: CaseStudyAudience;
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export const CASE_STUDY_CATEGORIES = [
  'Web Platform',
  'POS & Retail',
  'Cloud & DevOps',
  'AI & Automation',
  'API & Integrations',
  'Security & Infrastructure',
  'Mobile App',
] as const;

export const CASE_STUDY_INDUSTRIES = [
  'Education & TVET',
  'Retail & FMCG',
  'Hospitality & Taverns',
  'FinTech & Payments',
  'Healthcare',
  'Logistics & Supply Chain',
  'Government & Public Sector',
  'Media & Publishing',
  'Real Estate',
  'Other',
] as const;

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export async function getPublishedCaseStudies(options: {
  surface: 'public' | 'console';
  category?: string;
  industry?: string;
  q?: string;
}): Promise<CaseStudyItem[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  let query = supabase
    .from('case_studies')
    .select('*')
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false, nullsFirst: false });

  if (options.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }

  if (options.industry && options.industry !== 'all') {
    query = query.eq('industry', options.industry);
  }

  if (options.q && options.q.trim()) {
    const term = options.q.trim().replace(/[%_,]/g, '');
    query = query.or(
      `title.ilike.%${term}%,summary.ilike.%${term}%,client_name.ilike.%${term}%,industry.ilike.%${term}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    console.error('getPublishedCaseStudies error:', error.message);
    return [];
  }
  return (data ?? []) as CaseStudyItem[];
}

export async function getCaseStudyBySlug(
  slug: string,
  surface: 'public' | 'console'
): Promise<CaseStudyItem | null> {
  const supabase = await createClient();
  const allowedAudiences =
    surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  const { data, error } = await supabase
    .from('case_studies')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .maybeSingle();

  if (error) {
    console.error('getCaseStudyBySlug error:', error.message);
    return null;
  }
  return (data as CaseStudyItem) ?? null;
}

export async function getAllCaseStudiesAdmin(): Promise<CaseStudyItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('case_studies')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('getAllCaseStudiesAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as CaseStudyItem[];
}

export async function getCaseStudyByIdAdmin(
  id: string
): Promise<CaseStudyItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('case_studies')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getCaseStudyByIdAdmin error:', error.message);
    return null;
  }
  return (data as CaseStudyItem) ?? null;
}