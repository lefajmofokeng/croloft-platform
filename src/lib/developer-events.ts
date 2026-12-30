import { createClient } from '@/lib/supabase/server';

export type DeveloperEventStatus = 'upcoming' | 'ongoing' | 'ended';

export interface DeveloperEventItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  location: string | null;
  event_url: string | null;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginatedDeveloperEvents {
  items: DeveloperEventItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const DEVELOPER_EVENT_CATEGORIES = [
  'Hackathon',
  'API Briefing',
  'SDK Release',
  'Workshop',
  'Webinar',
  'Office Hours',
  'Conference',
  'Community',
] as const;

export function slugifyDeveloperEventTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function getDeveloperEventStatus(
  startDate: string,
  endDate: string
): DeveloperEventStatus {
  const today = new Date().toISOString().slice(0, 10);
  if (today < startDate) return 'upcoming';
  if (today > endDate) return 'ended';
  return 'ongoing';
}

export function formatDeveloperEventStatusLabel(
  status: DeveloperEventStatus
): string {
  if (status === 'ongoing') return 'Ongoing';
  if (status === 'upcoming') return 'Upcoming';
  return 'Ended';
}

export function formatDeveloperEventDateRange(
  startDate: string,
  endDate: string
): string {
  const fmt = (d: string) =>
    new Date(`${d}T00:00:00`).toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  if (startDate === endDate) return fmt(startDate);
  return `${fmt(startDate)} – ${fmt(endDate)}`;
}

export async function getPublishedDeveloperEvents(options: {
  category?: string;
  status?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedDeveloperEvents> {
  const supabase = await createClient();

  const pageSize =
    options.pageSize && options.pageSize > 0
      ? Math.min(options.pageSize, 100)
      : 12;
  const requestedPage =
    options.page && options.page > 0 ? Math.floor(options.page) : 1;

  let query = supabase
    .from('developer_events')
    .select('*', { count: 'exact' })
    .eq('is_published', true)
    .order('is_featured', { ascending: false })
    .order('start_date', { ascending: false });

  if (options.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }

  if (options.status && options.status !== 'all') {
    const today = new Date().toISOString().slice(0, 10);
    if (options.status === 'upcoming') {
      query = query.gt('start_date', today);
    } else if (options.status === 'ended') {
      query = query.lt('end_date', today);
    } else if (options.status === 'ongoing') {
      query = query.lte('start_date', today).gte('end_date', today);
    }
  }

  if (options.q && options.q.trim()) {
    const term = options.q.trim().replace(/[%_,]/g, '');
    query = query.or(
      `title.ilike.%${term}%,summary.ilike.%${term}%,location.ilike.%${term}%`
    );
  }

  const from = (requestedPage - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) {
    console.error('getPublishedDeveloperEvents error:', error.message);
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
    items: (data ?? []) as DeveloperEventItem[],
    totalCount,
    page: requestedPage,
    pageSize,
    totalPages,
  };
}

export async function getDeveloperEventBySlug(
  slug: string
): Promise<DeveloperEventItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('developer_events')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    console.error('getDeveloperEventBySlug error:', error.message);
    return null;
  }
  return (data as DeveloperEventItem) ?? null;
}

export async function getAllDeveloperEventsAdmin(): Promise<DeveloperEventItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('developer_events')
    .select('*')
    .order('start_date', { ascending: false });

  if (error) {
    console.error('getAllDeveloperEventsAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as DeveloperEventItem[];
}

export async function getDeveloperEventByIdAdmin(
  id: string
): Promise<DeveloperEventItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('developer_events')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getDeveloperEventByIdAdmin error:', error.message);
    return null;
  }
  return (data as DeveloperEventItem) ?? null;
}