'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';

export async function updateInquiryStatusAction(
  id: string,
  status: 'new' | 'reviewing' | 'resolved'
): Promise<{ ok: boolean; error?: string }> {
  const admin = createAdminClient();
  const { error } = await admin
    .from('contact_inquiries')
    .update({ status })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/contact');
  return { ok: true };
}

export async function deleteInquiryAction(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const admin = createAdminClient();
  const { error } = await admin
    .from('contact_inquiries')
    .delete()
    .eq('id', id);

  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/contact');
  return { ok: true };
}

export async function updateReportStatusAction(
  id: string,
  status: 'open' | 'reviewed' | 'dismissed'
): Promise<{ ok: boolean; error?: string }> {
  const admin = createAdminClient();
  const { error } = await admin
    .from('contact_reports')
    .update({ status })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/contact');
  return { ok: true };
}

export async function deleteReportAction(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const admin = createAdminClient();
  const { error } = await admin
    .from('contact_reports')
    .delete()
    .eq('id', id);

  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/contact');
  return { ok: true };
}