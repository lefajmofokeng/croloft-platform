'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { deriveGlossaryLetter, slugifyTerm } from '@/lib/glossary';

function parsePayload(formData: FormData) {
  const term = String(formData.get('term') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyTerm(rawSlug || term);
  const letter = deriveGlossaryLetter(
    term,
    String(formData.get('letter') ?? '')
  );
  const category = String(formData.get('category') ?? 'Software').trim();
  const short_definition = String(
    formData.get('short_definition') ?? ''
  ).trim();
  const full_definition = String(
    formData.get('full_definition') ?? ''
  ).trim();
  const audience = String(formData.get('audience') ?? 'both') as
    | 'public'
    | 'console'
    | 'both';
  const is_published = formData.get('is_published') === 'on';

  return {
    term,
    slug,
    letter,
    category,
    short_definition,
    full_definition,
    audience,
    is_published,
    updated_at: new Date().toISOString(),
  };
}

function revalidateAll() {
  revalidatePath('/glossary');
  revalidatePath('/console/glossary');
  revalidatePath('/admin/glossary');
}

export async function createGlossaryTermAction(formData: FormData) {
  const payload = parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase.from('glossary_terms').insert(payload);
  if (error) {
    throw new Error(`Failed to create glossary term: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/glossary');
}

export async function updateGlossaryTermAction(id: string, formData: FormData) {
  const payload = parsePayload(formData);
  const supabase = createAdminClient();

  const { error } = await supabase
    .from('glossary_terms')
    .update(payload)
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update glossary term: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/glossary');
}

export async function deleteGlossaryTermAction(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('glossary_terms')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete glossary term: ${error.message}`);
  }

  revalidateAll();
  redirect('/admin/glossary');
}