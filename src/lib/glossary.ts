import { createClient } from '@/lib/supabase/server';

export type GlossaryAudience = 'public' | 'console' | 'both';

export interface GlossaryTermItem {
  id: string;
  slug: string;
  term: string;
  letter: string;
  short_definition: string;
  full_definition: string;
  category: string;
  audience: GlossaryAudience;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export const GLOSSARY_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '#',
] as const;

export const GLOSSARY_CATEGORIES = [
  'Software',
  'Cloud',
  'AI & Data',
  'Security',
  'Networking',
  'APIs & Webhooks',
  'Blockchain',
  'Databases',
  'Business & IT Ops',
] as const;

export function slugifyTerm(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function deriveGlossaryLetter(term: string, explicitLetter?: string): string {
  const cleaned = (explicitLetter ?? '').trim().toUpperCase();
  if (/^[A-Z]$/.test(cleaned)) return cleaned;
  const first = term.trim().charAt(0).toUpperCase();
  return /^[A-Z]$/.test(first) ? first : '#';
}

export async function getPublishedGlossaryTerms(options: {
  surface: 'public' | 'console';
  letter?: string;
  category?: string;
  q?: string;
}): Promise<GlossaryTermItem[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  let query = supabase
    .from('glossary_terms')
    .select('*')
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .order('letter', { ascending: true })
    .order('term', { ascending: true });

  if (options.letter && options.letter !== 'all') {
    query = query.eq('letter', options.letter.toUpperCase());
  }

  if (options.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }

  if (options.q && options.q.trim()) {
    const term = options.q.trim().replace(/[%_,]/g, '');
    query = query.or(
      `term.ilike.%${term}%,short_definition.ilike.%${term}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    console.error('getPublishedGlossaryTerms error:', error.message);
    return [];
  }
  return (data ?? []) as GlossaryTermItem[];
}

export async function getGlossaryTermBySlug(
  slug: string,
  surface: 'public' | 'console'
): Promise<GlossaryTermItem | null> {
  const supabase = await createClient();
  const allowedAudiences =
    surface === 'console' ? ['console', 'both'] : ['public', 'both'];

  const { data, error } = await supabase
    .from('glossary_terms')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .maybeSingle();

  if (error) {
    console.error('getGlossaryTermBySlug error:', error.message);
    return null;
  }
  return (data as GlossaryTermItem) ?? null;
}

export async function getAllGlossaryTermsAdmin(): Promise<GlossaryTermItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('glossary_terms')
    .select('*')
    .order('letter', { ascending: true })
    .order('term', { ascending: true });

  if (error) {
    console.error('getAllGlossaryTermsAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as GlossaryTermItem[];
}

export async function getGlossaryTermByIdAdmin(
  id: string
): Promise<GlossaryTermItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('glossary_terms')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getGlossaryTermByIdAdmin error:', error.message);
    return null;
  }
  return (data as GlossaryTermItem) ?? null;
}