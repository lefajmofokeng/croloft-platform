'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';

export async function submitDeveloperSupportAction(input: {
  developer_or_app_name: string;
  dev_email: string;
  client_id_or_hash: string;
  protocol_environment: string;
  request_uri: string;
  payload_context: string;
}): Promise<{ ok: boolean; ticketId?: string; error?: string }> {
  const developer_or_app_name = input.developer_or_app_name.trim();
  const dev_email = input.dev_email.trim();
  const client_id_or_hash = input.client_id_or_hash.trim();
  const protocol_environment = input.protocol_environment.trim();
  const request_uri = input.request_uri.trim();
  const payload_context = input.payload_context.trim();

  if (
    !developer_or_app_name ||
    !dev_email ||
    !client_id_or_hash ||
    !protocol_environment ||
    !request_uri ||
    !payload_context
  ) {
    return { ok: false, error: 'All engineering fields are required.' };
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('developer_support_tickets')
    .insert({
      developer_or_app_name,
      dev_email,
      client_id_or_hash,
      protocol_environment,
      request_uri,
      payload_context,
    })
    .select('id')
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? 'Failed to dispatch engineering payload.',
    };
  }

  revalidatePath('/admin/developers/support');
  return { ok: true, ticketId: String(data.id) };
}