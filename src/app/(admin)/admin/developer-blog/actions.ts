'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { resolveCoverImageUrl } from '@/lib/news-image-upload';
import {
  DEVELOPER_BLOG_CATEGORIES,
  slugifyTitle,
  type DeveloperBlogAudience,
} from '@/lib/developer-blog';

const ALLOWED_AUDIENCES: readonly DeveloperBlogAudience[] = [
  'public',
  'developer',
  'both',
];

function normalizeAudience(raw: string): DeveloperBlogAudience {
  return (ALLOWED_AUDIENCES as readonly string[]).includes(raw)
    ? (raw as DeveloperBlogAudience)
    : 'both';
}

function normalizeCategory(raw: string): string {
  return (DEVELOPER_BLOG_CATEGORIES as readonly string[]).includes(raw)
    ? raw
    : DEVELOPER_BLOG_CATEGORIES[0];
}

async function parsePayload(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyTitle(rawSlug || title);
  const author_name = String(formData.get('author_name') ?? '').trim();
  const summary = String(formData.get('summary') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const category = normalizeCategory(String(formData.get('category') ?? '').trim());
  const audience = normalizeAudience(String(formData.get('audience') ?? '').trim());
  const cover_image_url = await resolveCoverImageUrl(formData, 'company-news');
  const is_featured = formData.get('is_featured') === 'on';
  const is_published = formData.get('is_published') === 'on';

  if (!title || !slug || !author_name || !summary || !body) {
    throw new Error('Title, slug, author, summary, and body are required.');
  }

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
    updated_at: new Date().toISOString(),
  };
}

function revalidateBlogPaths(slugs: Array<string | null | undefined>) {
  revalidatePath('/developer-blog');
  revalidatePath('/developers/blog');
  revalidatePath('/admin/developer-blog');

  const uniqueSlugs = new Set(slugs.filter((s): s is string => Boolean(s)));
  for (const slug of uniqueSlugs) {
    revalidatePath(`/developer-blog/${slug}`);
    revalidatePath(`/developers/blog/${slug}`);
  }
}

export async function createDeveloperBlogAction(formData: FormData) {
  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase.from('developer_blog_posts').insert({
    ...payload,
    published_at: payload.is_published ? new Date().toISOString() : null,
  });

  if (error) {
    throw new Error(`Failed to create blog post: ${error.message}`);
  }

  revalidateBlogPaths([payload.slug]);
  redirect('/admin/developer-blog');
}

export async function updateDeveloperBlogAction(id: string, formData: FormData) {
  if (!id) {
    throw new Error('Missing blog post id.');
  }

  const payload = await parsePayload(formData);
  const supabase = createAdminClient();

  const { data: existing, error: fetchError } = await supabase
    .from('developer_blog_posts')
    .select('slug, published_at')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) {
    throw new Error(`Failed to load blog post: ${fetchError.message}`);
  }

  const published_at = payload.is_published
    ? existing?.published_at ?? new Date().toISOString()
    : null;

  const { error } = await supabase
    .from('developer_blog_posts')
    .update({
      ...payload,
      published_at,
    })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update blog post: ${error.message}`);
  }

  revalidateBlogPaths([existing?.slug, payload.slug]);
  redirect('/admin/developer-blog');
}

export async function deleteDeveloperBlogAction(id: string) {
  if (!id) {
    throw new Error('Missing blog post id.');
  }

  const supabase = createAdminClient();

  const { data: existing, error: fetchError } = await supabase
    .from('developer_blog_posts')
    .select('slug')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) {
    throw new Error(`Failed to load blog post: ${fetchError.message}`);
  }

  const { error } = await supabase
    .from('developer_blog_posts')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete blog post: ${error.message}`);
  }

  revalidateBlogPaths([existing?.slug]);
  redirect('/admin/developer-blog');
}