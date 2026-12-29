'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import type { ConnectionType, ContactSurface } from '@/lib/contact-shared';

export async function submitContactInquiryAction(input: {
  surface: ContactSurface;
  full_name: string;
  email: string;
  location: string;
  connection_type: ConnectionType;
  industry?: string;
  business_phone?: string;
  job_role?: string;
  company_phone?: string;
  inquiry_details: string;
  project_context?: string;
  previous_contact_person?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const full_name = input.full_name.trim();
  const email = input.email.trim();
  const location = input.location.trim();
  const inquiry_details = input.inquiry_details.trim();

  if (!full_name || !email || !location || !inquiry_details) {
    return { ok: false, error: 'Please complete all required fields.' };
  }

  if (input.connection_type === 'business') {
    if (!input.industry?.trim() || !input.business_phone?.trim()) {
      return {
        ok: false,
        error: 'Industry and telephone number are required for business inquiries.',
      };
    }
  }

  if (input.connection_type === 'work') {
    if (!input.job_role?.trim() || !input.company_phone?.trim()) {
      return {
        ok: false,
        error: 'Job role and company telephone number are required for work inquiries.',
      };
    }
  }

  const admin = createAdminClient();
  const { error } = await admin.from('contact_inquiries').insert({
    surface: input.surface,
    full_name,
    email,
    location,
    connection_type: input.connection_type,
    industry:
      input.connection_type === 'business' ? input.industry?.trim() ?? null : null,
    business_phone:
      input.connection_type === 'business'
        ? input.business_phone?.trim() ?? null
        : null,
    job_role:
      input.connection_type === 'work' ? input.job_role?.trim() ?? null : null,
    company_phone:
      input.connection_type === 'work' ? input.company_phone?.trim() ?? null : null,
    inquiry_details,
    project_context: (input.project_context ?? '').trim(),
    previous_contact_person: (input.previous_contact_person ?? '').trim(),
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath('/admin/contact');
  return { ok: true };
}

export async function submitContactReportAction(input: {
  surface: ContactSurface;
  reason: string;
  details?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const reason = input.reason.trim();
  if (!reason) {
    return { ok: false, error: 'Please select a report reason.' };
  }

  const admin = createAdminClient();
  const { error } = await admin.from('contact_reports').insert({
    surface: input.surface,
    reason,
    details: (input.details ?? '').trim(),
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath('/admin/contact');
  return { ok: true };
}