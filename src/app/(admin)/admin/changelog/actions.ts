'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { slugifyChangelog } from '@/lib/changelog';

function cleanOptional(formData: FormData, key: string): string | null {
  const val = String(formData.get(key) ?? '').trim();
  return val || null;
}

function parsePayload(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyChangelog(rawSlug || title);
  const version_tag = String(formData.get('version_tag') ?? '').trim();
  const excerpt = String(formData.get('excerpt') ?? '').trim();
  const release_date =
    String(formData.get('release_date') ?? '').trim() ||
    new Date().toISOString().slice(0, 10);
  const category = String(formData.get('category') ?? 'Release').trim();
  const audience = String(formData.get('audience') ?? 'both') as
    | 'public'
    | 'console'
    | 'both';
  const is_published = formData.get('is_published') === 'on';

  return {
    title,
    slug,
    version_tag,
    excerpt,
    release_date,
    category,
    audience,
    new_features: cleanOptional(formData, 'new_features'),
    improvements: cleanOptional(formData, 'improvements'),
    bug_fixes: cleanOptional(formData, 'bug_fixes'),
    whats_new: cleanOptional(formData, 'whats_new'),
    what_changed: cleanOptional(formData, 'what_changed'),
    who_it_affected: cleanOptional(formData, 'who_it_affected'),
    why_it_matters: cleanOptional(formData, 'why_it_matters'),
    is_published,
    updated_at: new Date().toISOString(),
  };
}

function revalidateAll() {
  revalidatePath('/changelog');
  revalidatePath('/console/changelog');
  revalidatePath('/admin/changelog');
}

export async function createChangelogAction(formData: FormData) {
  const payload = parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase.from('changelog_entries').insert(payload);
  if (error) {
    throw new Error(`Failed to create changelog entry: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/changelog');
}

export async function updateChangelogAction(id: string, formData: FormData) {
  const payload = parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase
    .from('changelog_entries')
    .update(payload)
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update changelog entry: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/changelog');
}

export async function deleteChangelogAction(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('changelog_entries')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete changelog entry: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/changelog');
}