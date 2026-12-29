'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import type { DeveloperSupportStatus } from '@/lib/developer-support-shared';

export async function updateDeveloperSupportStatusAction(
  id: string,
  status: DeveloperSupportStatus
): Promise<{ ok: boolean; error?: string }> {
  const admin = createAdminClient();
  const { error } = await admin
    .from('developer_support_tickets')
    .update({ status })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/developers/support');
  return { ok: true };
}

export async function deleteDeveloperSupportTicketAction(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const admin = createAdminClient();
  const { error } = await admin
    .from('developer_support_tickets')
    .delete()
    .eq('id', id);

  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/developers/support');
  return { ok: true };
}