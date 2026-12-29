'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  DEFAULT_APPLICATION_FIELDS,
  slugifyJobTitle,
  splitLines,
  type CareerDetailSection,
  type CareerFormField,
} from '@/lib/careers-shared';
import { emitConsoleNotification } from '@/lib/notifications';

function cleanDate(formData: FormData, key: string): string | null {
  const value = String(formData.get(key) ?? '').trim();
  return value || null;
}

function parseJobPayload(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const slug = slugifyJobTitle(String(formData.get('slug') ?? '').trim() || title);
  const department = String(formData.get('department') ?? 'Engineering').trim();
  const location = String(formData.get('location') ?? '').trim();
  const employment_type = String(
    formData.get('employment_type') ?? 'Full-time · Hybrid'
  ).trim();
  const summary = String(formData.get('summary') ?? '').trim();
  const about_role = String(formData.get('about_role') ?? '').trim();
  const requirements = splitLines(String(formData.get('requirements_text') ?? ''));
  const apply_from = cleanDate(formData, 'apply_from');
  const apply_until = cleanDate(formData, 'apply_until');

  let detail_sections: CareerDetailSection[] = [];
  try {
    const rawSections = JSON.parse(
      String(formData.get('detail_sections_json') ?? '[]')
    );
    if (Array.isArray(rawSections)) detail_sections = rawSections;
  } catch {
    detail_sections = [];
  }

  let application_fields: CareerFormField[] = DEFAULT_APPLICATION_FIELDS;
  try {
    const rawFields = JSON.parse(
      String(formData.get('application_fields_json') ?? '[]')
    );
    if (Array.isArray(rawFields)) application_fields = rawFields;
  } catch {
    application_fields = DEFAULT_APPLICATION_FIELDS;
  }

  const is_published = formData.get('is_published') === 'on';

  return {
    title,
    slug,
    department,
    location,
    employment_type,
    summary,
    about_role,
    requirements,
    detail_sections,
    application_fields,
    apply_from,
    apply_until,
    is_published,
    updated_at: new Date().toISOString(),
  };
}

export async function saveJobAction(jobId: string | null, formData: FormData) {
  const admin = createAdminClient();
  const payload = parseJobPayload(formData);

  const { error } = jobId
    ? await admin.from('career_jobs').update(payload).eq('id', jobId)
    : await admin.from('career_jobs').insert(payload);
    await emitConsoleNotification({
        category: 'career_job',
        title: jobId ? `Updated role: ${payload.title}` : `Published role: ${payload.title}`,
        body: `${payload.department} · ${payload.location} (${payload.is_published ? 'Published' : 'Draft'})`,
        href: '/admin/careers',
        metadata: { slug: payload.slug, is_published: payload.is_published },
        });

  if (error) {
    throw new Error(`Save job failed: ${error.message}`);
  }

  revalidatePath('/careers');
  revalidatePath('/admin/careers');
  redirect('/admin/careers');
}

export async function deleteJobAction(id: string) {
  const admin = createAdminClient();
  const { error } = await admin.from('career_jobs').delete().eq('id', id);
  if (error) {
    throw new Error(`Delete job failed: ${error.message}`);
  }

  revalidatePath('/careers');
  revalidatePath('/admin/careers');
  redirect('/admin/careers');
}

export async function updateApplicationStatusAction(
  applicationId: string,
  status: 'new' | 'reviewing' | 'shortlisted' | 'rejected'
) {
  const admin = createAdminClient();
  const { error } = await admin
    .from('job_applications')
    .update({ status })
    .eq('id', applicationId);
  if (error) {
    throw new Error(`Status update failed: ${error.message}`);
  }

  revalidatePath('/admin/careers/applications');
}