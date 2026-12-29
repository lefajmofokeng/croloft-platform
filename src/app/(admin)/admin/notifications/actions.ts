'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';

export async function markNotificationReadAction(id: string) {
  const admin = createAdminClient();
  const { error } = await admin
    .from('console_notifications')
    .update({ is_read: true })
    .eq('id', id);

  if (error) {
    throw new Error(`Mark read failed: ${error.message}`);
  }
  revalidatePath('/admin');
}

export async function markAllNotificationsReadAction() {
  const admin = createAdminClient();
  const { error } = await admin
    .from('console_notifications')
    .update({ is_read: true })
    .eq('is_read', false);

  if (error) {
    throw new Error(`Mark all read failed: ${error.message}`);
  }
  revalidatePath('/admin');
}