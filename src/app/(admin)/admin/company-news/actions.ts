'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { resolveCoverImageUrl } from '@/lib/news-image-upload';
import { slugifyTitle } from '@/lib/company-news';

async function parsePayload(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyTitle(rawSlug || title);
  const summary = String(formData.get('summary') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const category = String(formData.get('category') ?? 'News').trim();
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
    audience,
    cover_image_url,
    is_featured,
    is_published,
    published_at: is_published ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };
}

function revalidateAll() {
  revalidatePath('/news/company');
  revalidatePath('/console/company-news');
  revalidatePath('/admin/company-news');
}

export async function createCompanyNewsAction(formData: FormData) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase.from('company_news').insert(payload);
  if (error) {
    throw new Error(`Failed to create company news: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/company-news');
}

export async function updateCompanyNewsAction(id: string, formData: FormData) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase
    .from('company_news')
    .update(payload)
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update company news: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/company-news');
}

export async function deleteCompanyNewsAction(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase.from('company_news').delete().eq('id', id);
  if (error) {
    throw new Error(`Failed to delete company news: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/company-news');
}