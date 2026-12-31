'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  CHANGELOG_CATEGORIES,
  slugifyChangelog,
  type ChangelogAudience,
} from '@/lib/changelog';

const ALLOWED_AUDIENCES: readonly ChangelogAudience[] = [
  'public',
  'console',
  'developer',
  'both',
];

function normalizeAudience(raw: string): ChangelogAudience {
  return (ALLOWED_AUDIENCES as readonly string[]).includes(raw)
    ? (raw as ChangelogAudience)
    : 'both';
}

function normalizeCategory(raw: string): string {
  return (CHANGELOG_CATEGORIES as readonly string[]).includes(raw)
    ? raw
    : CHANGELOG_CATEGORIES[0];
}

function normalizeReleaseDate(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  return new Date().toISOString().slice(0, 10);
}

function cleanOptional(formData: FormData, key: string): string | null {
  const val = String(formData.get(key) ?? '').trim();
  return val ? val.slice(0, 10000) : null;
}

function parsePayload(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyChangelog(rawSlug || title);
  const version_tag = String(formData.get('version_tag') ?? '').trim();
  const excerpt = String(formData.get('excerpt') ?? '').trim();
  const release_date = normalizeReleaseDate(
    String(formData.get('release_date') ?? '')
  );
  const category = normalizeCategory(
    String(formData.get('category') ?? 'Release').trim()
  );
  const audience = normalizeAudience(
    String(formData.get('audience') ?? 'both').trim()
  );
  const is_published = formData.get('is_published') === 'on';

  if (!title || !slug || !version_tag || !excerpt) {
    throw new Error('Title, slug, version, and excerpt are required.');
  }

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
  revalidatePath('/developers/changelog');
  revalidatePath('/admin/changelog');
}

export async function createChangelogAction(formData: FormData) {
  // TODO: add await requireAdmin();
  const payload = parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase.from('changelog_entries').insert(payload);
  if (error) {
    console.error('createChangelogAction error:', error.message);
    throw new Error('Failed to create changelog entry.');
  }

  revalidateAll();
  redirect('/admin/changelog');
}

export async function updateChangelogAction(id: string, formData: FormData) {
  // TODO: add await requireAdmin();
  if (!id) throw new Error('Missing changelog entry id.');

  const payload = parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase
    .from('changelog_entries')
    .update(payload)
    .eq('id', id);

  if (error) {
    console.error('updateChangelogAction error:', error.message);
    throw new Error('Failed to update changelog entry.');
  }

  revalidateAll();
  redirect('/admin/changelog');
}

export async function deleteChangelogAction(id: string) {
  // TODO: add await requireAdmin();
  if (!id) throw new Error('Missing changelog entry id.');

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('changelog_entries')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('deleteChangelogAction error:', error.message);
    throw new Error('Failed to delete changelog entry.');
  }

  revalidateAll();
  redirect('/admin/changelog');
}