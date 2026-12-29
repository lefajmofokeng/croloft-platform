'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { emitConsoleNotification } from '@/lib/notifications';
import {
  slugifyCapabilityTitle,
  type CapabilityAudience,
  type CapabilityFaqItem,
  type CapabilitySection,
} from '@/lib/capabilities-shared';

function revalidateCapabilityPaths() {
  revalidatePath('/capabilities');
  revalidatePath('/console/capabilities');
  revalidatePath('/developers/capabilities');
  revalidatePath('/admin/capabilities');
}

export async function saveCapabilityAction(
  capabilityId: string | null,
  formData: FormData
) {
  const title = String(formData.get('title') ?? '').trim();
  const rawSlug = String(formData.get('slug') ?? '').trim();
  const slug = slugifyCapabilityTitle(rawSlug || title);
  const short_description = String(
    formData.get('short_description') ?? ''
  ).trim();
  const audience = String(
    formData.get('audience') ?? 'all'
  ) as CapabilityAudience;
  const sort_order = Number(formData.get('sort_order') ?? 0) || 0;
  const is_published = formData.get('is_published') === 'on';

  let sections: CapabilitySection[] = [];
  try {
    const parsed = JSON.parse(String(formData.get('sections_json') ?? '[]'));
    if (Array.isArray(parsed)) {
      sections = parsed.filter(
        (s) => s && String(s.title ?? '').trim() && String(s.description ?? '').trim()
      );
    }
  } catch {
    sections = [];
  }

  let faqs: CapabilityFaqItem[] = [];
  try {
    const parsed = JSON.parse(String(formData.get('faqs_json') ?? '[]'));
    if (Array.isArray(parsed)) {
      faqs = parsed.filter(
        (f) => f && String(f.question ?? '').trim() && String(f.answer ?? '').trim()
      );
    }
  } catch {
    faqs = [];
  }

  if (!title || !short_description) {
    throw new Error('Title and short description are required.');
  }

  const admin = createAdminClient();
  const payload = {
    title,
    slug: slug || `capability-${Date.now()}`,
    short_description,
    audience,
    sections,
    faqs,
    sort_order,
    is_published,
    updated_at: new Date().toISOString(),
  };

  const { error } = capabilityId
    ? await admin.from('capabilities').update(payload).eq('id', capabilityId)
    : await admin.from('capabilities').insert(payload);

  if (error) {
    throw new Error(`Save capability failed: ${error.message}`);
  }

  await emitConsoleNotification({
    audience: 'admin',
    category: 'system',
    title: capabilityId ? `Updated capability: ${title}` : `New capability: ${title}`,
    body: `Audience: ${audience} (${is_published ? 'Published' : 'Draft'})`,
    href: '/admin/capabilities',
    metadata: { slug: payload.slug },
  });

  revalidateCapabilityPaths();
  redirect('/admin/capabilities');
}

export async function deleteCapabilityAction(id: string) {
  const admin = createAdminClient();
  const { error } = await admin.from('capabilities').delete().eq('id', id);
  if (error) {
    throw new Error(`Delete capability failed: ${error.message}`);
  }

  revalidateCapabilityPaths();
  redirect('/admin/capabilities');
}