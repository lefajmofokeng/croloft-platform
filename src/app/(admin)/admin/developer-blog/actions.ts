'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { resolveCoverImageUrl } from '@/lib/news-image-upload';
import { slugifyTitle, type DeveloperBlogAudience } from '@/lib/developer-blog';

async function parsePayload(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyTitle(rawSlug || title);
  const author_name = String(formData.get('author_name') ?? '').trim();
  const summary = String(formData.get('summary') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const category = String(formData.get('category') ?? 'Engineering').trim();
  const audience = String(formData.get('audience') ?? 'both') as DeveloperBlogAudience;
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
    audience,
    cover_image_url,
    is_featured,
    is_published,
    published_at: is_published ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };
}

function revalidateAll() {
  revalidatePath('/developer-blog');
  revalidatePath('/developers/blog');
  revalidatePath('/admin/developer-blog');
}

export async function createDeveloperBlogAction(formData: FormData) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase.from('developer_blog_posts').insert(payload);
  if (error) {
    throw new Error(`Failed to create blog post: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/developer-blog');
}

export async function updateDeveloperBlogAction(id: string, formData: FormData) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase
    .from('developer_blog_posts')
    .update(payload)
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update blog post: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/developer-blog');
}

export async function deleteDeveloperBlogAction(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('developer_blog_posts')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete blog post: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/developer-blog');
}