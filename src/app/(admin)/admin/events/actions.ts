'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { resolveCoverImageUrl } from '@/lib/news-image-upload';
import { slugifyTitle } from '@/lib/events';

async function parsePayload(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyTitle(rawSlug || title);
  const summary = String(formData.get('summary') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const category = String(formData.get('category') ?? 'Product').trim();
  const location = String(formData.get('location') ?? '').trim() || null;
  const event_url = String(formData.get('event_url') ?? '').trim() || null;
  const start_date = String(formData.get('start_date') ?? '').trim();
  const end_date = String(formData.get('end_date') ?? '').trim();

  if (!start_date || !end_date) {
    throw new Error('Both start date and end date are required.');
  }
  if (end_date < start_date) {
    throw new Error('End date cannot be earlier than start date.');
  }

  const audience = String(formData.get('audience') ?? 'both') as
    | 'public'
    | 'console'
    | 'both';
  const cover_image_url = await resolveCoverImageUrl(formData, 'company-news');
  const is_featured = formData.get('is_featured') === 'on';
  const is_published = formData.get('is_published') === 'on';

  return {
    title,
    slug,
    summary,
    body,
    category,
    location,
    event_url,
    start_date,
    end_date,
    audience,
    cover_image_url,
    is_featured,
    is_published,
    updated_at: new Date().toISOString(),
  };
}

function revalidateAll() {
  revalidatePath('/events');
  revalidatePath('/console/events');
  revalidatePath('/admin/events');
}

export async function createEventAction(formData: FormData) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase.from('events').insert(payload);
  if (error) {
    throw new Error(`Failed to create event: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/events');
}

export async function updateEventAction(id: string, formData: FormData) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase.from('events').update(payload).eq('id', id);
  if (error) {
    throw new Error(`Failed to update event: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/events');
}

export async function deleteEventAction(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase.from('events').delete().eq('id', id);
  if (error) {
    throw new Error(`Failed to delete event: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/events');
}