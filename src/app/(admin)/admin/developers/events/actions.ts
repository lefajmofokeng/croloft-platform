'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import {
  DEVELOPER_EVENT_CATEGORIES,
  slugifyDeveloperEventTitle,
} from '@/lib/developer-events';

function parseBoolean(value: FormDataEntryValue | null): boolean {
  return value === 'on' || value === 'true' || value === '1';
}

function parseOptionalString(value: FormDataEntryValue | null): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function revalidateDeveloperEventPaths(slug?: string | null) {
  revalidatePath('/admin/developers/events');
  revalidatePath('/developers/events');
  if (slug) {
    revalidatePath(`/developers/events/${slug}`);
  }
}

export async function createDeveloperEvent(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyDeveloperEventTitle(rawSlug || title);
  const summary = String(formData.get('summary') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const categoryInput = String(formData.get('category') ?? '').trim();
  const category = (DEVELOPER_EVENT_CATEGORIES as readonly string[]).includes(
    categoryInput
  )
    ? categoryInput
    : DEVELOPER_EVENT_CATEGORIES[0];

  const startDate = String(formData.get('start_date') ?? '').trim();
  const endDate = String(formData.get('end_date') ?? '').trim();
  const location = parseOptionalString(formData.get('location'));
  const eventUrl = parseOptionalString(formData.get('event_url'));
  const coverImageUrl = parseOptionalString(formData.get('cover_image_url'));
  const isFeatured = parseBoolean(formData.get('is_featured'));
  const isPublished = parseBoolean(formData.get('is_published'));

  if (!title || !slug || !summary || !body || !startDate || !endDate) {
    throw new Error('Title, slug, summary, body, start date, and end date are required.');
  }

  const supabase = await createClient();
  const { error } = await supabase.from('developer_events').insert({
    slug,
    title,
    summary,
    body,
    category,
    location,
    event_url: eventUrl,
    start_date: startDate,
    end_date: endDate,
    cover_image_url: coverImageUrl,
    is_featured: isFeatured,
    is_published: isPublished,
  });

  if (error) {
    throw new Error(`Failed to create developer event: ${error.message}`);
  }

  revalidateDeveloperEventPaths(slug);
  redirect('/admin/developers/events');
}

export async function updateDeveloperEvent(id: string, formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyDeveloperEventTitle(rawSlug || title);
  const summary = String(formData.get('summary') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const categoryInput = String(formData.get('category') ?? '').trim();
  const category = (DEVELOPER_EVENT_CATEGORIES as readonly string[]).includes(
    categoryInput
  )
    ? categoryInput
    : DEVELOPER_EVENT_CATEGORIES[0];

  const startDate = String(formData.get('start_date') ?? '').trim();
  const endDate = String(formData.get('end_date') ?? '').trim();
  const location = parseOptionalString(formData.get('location'));
  const eventUrl = parseOptionalString(formData.get('event_url'));
  const coverImageUrl = parseOptionalString(formData.get('cover_image_url'));
  const isFeatured = parseBoolean(formData.get('is_featured'));
  const isPublished = parseBoolean(formData.get('is_published'));

  if (!id || !title || !slug || !summary || !body || !startDate || !endDate) {
    throw new Error('Missing required developer event fields.');
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from('developer_events')
    .select('slug')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabase
    .from('developer_events')
    .update({
      slug,
      title,
      summary,
      body,
      category,
      location,
      event_url: eventUrl,
      start_date: startDate,
      end_date: endDate,
      cover_image_url: coverImageUrl,
      is_featured: isFeatured,
      is_published: isPublished,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update developer event: ${error.message}`);
  }

  revalidateDeveloperEventPaths(existing?.slug);
  revalidateDeveloperEventPaths(slug);
  redirect('/admin/developers/events');
}

export async function toggleDeveloperEventPublished(
  id: string,
  nextPublished: boolean
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('developer_events')
    .update({
      is_published: nextPublished,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('slug')
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to toggle publish state: ${error.message}`);
  }

  revalidateDeveloperEventPaths(data?.slug);
}

export async function deleteDeveloperEvent(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('developer_events')
    .delete()
    .eq('id', id)
    .select('slug')
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to delete developer event: ${error.message}`);
  }

  revalidateDeveloperEventPaths(data?.slug);
  redirect('/admin/developers/events');
}