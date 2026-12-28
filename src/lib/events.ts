import { createClient } from '@/lib/supabase/server';

export type EventAudience = 'public' | 'console' | 'developer' | 'both';
export type EventStatus = 'upcoming' | 'ongoing' | 'ended';

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  location: string | null;
  event_url: string | null;
  start_date: string; // YYYY-MM-DD
  end_date: string;   // YYYY-MM-DD
  audience: EventAudience;
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export const EVENT_CATEGORIES = [
  'Product',
  'Promotions',
  'Launch',
  'Webinar',
  'Workshop',
  'Conference',
  'Community',
  'Announcement',
] as const;

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function getEventStatus(startDate: string, endDate: string): EventStatus {
  const today = new Date().toISOString().slice(0, 10);
  if (today < startDate) return 'upcoming';
  if (today > endDate) return 'ended';
  return 'ongoing';
}

export function formatEventStatusLabel(status: EventStatus): string {
  if (status === 'ongoing') return 'Ongoing';
  if (status === 'upcoming') return 'Upcoming';
  return 'Ended';
}

export function formatEventDateRange(startDate: string, endDate: string): string {
  const fmt = (d: string) =>
    new Date(`${d}T00:00:00`).toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  if (startDate === endDate) return fmt(startDate);
  return `${fmt(startDate)} – ${fmt(endDate)}`;
}

export async function getPublishedEvents(options: {
  surface: 'public' | 'console' | 'developer';
  category?: string;
  status?: string;
  q?: string;
}): Promise<EventItem[]> {
  const supabase = await createClient();
  const allowedAudiences =
    options.surface === 'developer'
      ? ['developer', 'both']
      : options.surface === 'console'
        ? ['console', 'both']
        : ['public', 'both'];

  let query = supabase
    .from('events')
    .select('*')
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .order('is_featured', { ascending: false })
    .order('start_date', { ascending: false });

  if (options.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }

  if (options.q && options.q.trim()) {
    const term = options.q.trim().replace(/[%_,]/g, '');
    query = query.or(
      `title.ilike.%${term}%,summary.ilike.%${term}%,location.ilike.%${term}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    console.error('getPublishedEvents error:', error.message);
    return [];
  }

  const items = (data ?? []) as EventItem[];

  if (options.status && options.status !== 'all') {
    return items.filter(
      (item) => getEventStatus(item.start_date, item.end_date) === options.status
    );
  }

  return items;
}

export async function getEventBySlug(
  slug: string,
  surface: 'public' | 'console' | 'developer'
): Promise<EventItem | null> {
  const supabase = await createClient();
  const allowedAudiences =
    surface === 'developer'
      ? ['developer', 'both']
      : surface === 'console'
        ? ['console', 'both']
        : ['public', 'both'];

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .in('audience', allowedAudiences)
    .maybeSingle();

  if (error) {
    console.error('getEventBySlug error:', error.message);
    return null;
  }
  return (data as EventItem) ?? null;
}

export async function getAllEventsAdmin(): Promise<EventItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('start_date', { ascending: false });

  if (error) {
    console.error('getAllEventsAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as EventItem[];
}

export async function getEventByIdAdmin(id: string): Promise<EventItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getEventByIdAdmin error:', error.message);
    return null;
  }
  return (data as EventItem) ?? null;
}