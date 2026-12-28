'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { resolveCoverImageUrl } from '@/lib/news-image-upload';
import { slugifyTitle } from '@/lib/case-studies';

async function parsePayload(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyTitle(rawSlug || title);
  const client_name = String(formData.get('client_name') ?? '').trim();
  const industry = String(formData.get('industry') ?? 'Other').trim();
  const category = String(formData.get('category') ?? 'Web Platform').trim();
  const outcome_metric =
    String(formData.get('outcome_metric') ?? '').trim() || null;
  const summary = String(formData.get('summary') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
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
    client_name,
    industry,
    category,
    outcome_metric,
    summary,
    body,
    audience,
    cover_image_url,
    is_featured,
    is_published,
    published_at: is_published ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };
}

function revalidateAll() {
  revalidatePath('/case-studies');
  revalidatePath('/console/case-studies');
  revalidatePath('/admin/case-studies');
}

export async function createCaseStudyAction(formData: FormData) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase.from('case_studies').insert(payload);
  if (error) {
    throw new Error(`Failed to create case study: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/case-studies');
}

export async function updateCaseStudyAction(id: string, formData: FormData) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase
    .from('case_studies')
    .update(payload)
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update case study: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/case-studies');
}

export async function deleteCaseStudyAction(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase.from('case_studies').delete().eq('id', id);
  if (error) {
    throw new Error(`Failed to delete case study: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/case-studies');
}