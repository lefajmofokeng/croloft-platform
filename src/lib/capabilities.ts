import { createAdminClient } from '@/lib/supabase/admin';
import type {
  CapabilityAudience,
  CapabilityFaqItem,
  CapabilityRecord,
  CapabilitySection,
} from './capabilities-shared';

function normalizeCapability(row: Record<string, unknown>): CapabilityRecord {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    short_description: String(row.short_description ?? ''),
    audience: (row.audience as CapabilityAudience) ?? 'all',
    sections: Array.isArray(row.sections)
      ? (row.sections as CapabilitySection[])
      : [],
    faqs: Array.isArray(row.faqs) ? (row.faqs as CapabilityFaqItem[]) : [],
    sort_order: Number(row.sort_order ?? 0),
    is_published: Boolean(row.is_published),
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  };
}

export async function getPublishedCapabilities(
  surface: 'public' | 'console' | 'developer'
): Promise<CapabilityRecord[]> {
  const supabase = createAdminClient();
  const audiences: CapabilityAudience[] =
    surface === 'public'
      ? ['all', 'public']
      : surface === 'console'
        ? ['all', 'console']
        : ['all', 'developer'];

  const { data, error } = await supabase
    .from('capabilities')
    .select('*')
    .eq('is_published', true)
    .in('audience', audiences)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getPublishedCapabilities error:', error.message);
    return [];
  }

  return (data ?? []).map((r) => normalizeCapability(r as Record<string, unknown>));
}

export async function getPublishedCapabilityBySlug(
  slug: string,
  surface: 'public' | 'console' | 'developer'
): Promise<CapabilityRecord | null> {
  const supabase = createAdminClient();
  const audiences: CapabilityAudience[] =
    surface === 'public'
      ? ['all', 'public']
      : surface === 'console'
        ? ['all', 'console']
        : ['all', 'developer'];

  const { data, error } = await supabase
    .from('capabilities')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .in('audience', audiences)
    .maybeSingle();

  if (error || !data) return null;
  return normalizeCapability(data as Record<string, unknown>);
}

export async function getAllCapabilitiesAdmin(): Promise<CapabilityRecord[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('capabilities')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getAllCapabilitiesAdmin error:', error.message);
    return [];
  }

  return (data ?? []).map((r) => normalizeCapability(r as Record<string, unknown>));
}

export async function getCapabilityByIdAdmin(
  id: string
): Promise<CapabilityRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('capabilities')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error || !data) return null;
  return normalizeCapability(data as Record<string, unknown>);
}