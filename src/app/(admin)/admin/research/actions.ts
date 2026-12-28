'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { resolveCoverImageUrl } from '@/lib/news-image-upload';
import { slugifyTitle } from '@/lib/research-papers';

async function parsePayload(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyTitle(rawSlug || title);
  const author_name = String(formData.get('author_name') ?? '').trim();
  const summary = String(formData.get('summary') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const category = String(formData.get('category') ?? 'Applied AI').trim();
  const rawYear = String(formData.get('publication_year') ?? '').trim();
  const publication_year = rawYear ? Number(rawYear) : null;
  const paper_url = String(formData.get('paper_url') ?? '').trim() || null;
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
    author_name,
    summary,
    body,
    category,
    publication_year:
      publication_year && Number.isFinite(publication_year)
        ? publication_year
        : null,
    paper_url,
    audience,
    cover_image_url,
    is_featured,
    is_published,
    published_at: is_published ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };
}

function revalidateAll() {
  revalidatePath('/research');
  revalidatePath('/console/research');
  revalidatePath('/admin/research');
}

export async function createResearchPaperAction(formData: FormData) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase.from('research_papers').insert(payload);
  if (error) {
    throw new Error(`Failed to create research paper: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/research');
}

export async function updateResearchPaperAction(
  id: string,
  formData: FormData
) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase
    .from('research_papers')
    .update(payload)
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update research paper: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/research');
}

export async function deleteResearchPaperAction(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('research_papers')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete research paper: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/research');
}