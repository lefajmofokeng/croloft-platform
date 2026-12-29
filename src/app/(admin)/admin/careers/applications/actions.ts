'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import type { ApplicationStatus, StatusHistoryEntry } from '@/lib/careers-shared';

export async function updateApplicationWorkflowAction(input: {
  applicationId: string;
  status: ApplicationStatus;
  reviewerNotes?: string;
}) {
  const admin = createAdminClient();
  const { data: existing, error: readErr } = await admin
    .from('job_applications')
    .select('status, status_history, reviewer_notes')
    .eq('id', input.applicationId)
    .maybeSingle();

  if (readErr || !existing) {
    return { ok: false, error: 'Application not found.' };
  }

  const history = Array.isArray(existing.status_history)
    ? (existing.status_history as StatusHistoryEntry[])
    : [];

  const nextHistory =
    existing.status !== input.status
      ? [
          ...history,
          {
            status: input.status,
            at: new Date().toISOString(),
            note: (input.reviewerNotes ?? '').trim() || undefined,
          },
        ]
      : history;

  const { error } = await admin
    .from('job_applications')
    .update({
      status: input.status,
      reviewer_notes:
        input.reviewerNotes !== undefined
          ? input.reviewerNotes
          : existing.reviewer_notes ?? '',
      status_history: nextHistory,
      updated_at: new Date().toISOString(),
    })
    .eq('id', input.applicationId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath('/admin/careers/applications');
  return { ok: true };
}

export async function bulkUpdateApplicationStatusAction(input: {
  applicationIds: string[];
  status: ApplicationStatus;
}) {
  if (!input.applicationIds.length) return { ok: false, error: 'None selected.' };

  for (const id of input.applicationIds) {
    await updateApplicationWorkflowAction({ applicationId: id, status: input.status });
  }

  revalidatePath('/admin/careers/applications');
  return { ok: true };
}

export async function getSignedApplicationFileUrlAction(path: string) {
  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from('job-applications')
    .createSignedUrl(path, 60 * 10);

  if (error || !data?.signedUrl) {
    return { ok: false, error: error?.message ?? 'Could not sign file URL.' };
  }
  return { ok: true, url: data.signedUrl };
}