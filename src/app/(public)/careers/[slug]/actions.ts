// src/app/(public)/careers/[slug]/actions.ts
'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import type { CareerFormField } from '@/lib/careers-shared';

export async function submitJobApplicationAction(formData: FormData) {
  const jobId = String(formData.get('job_id') ?? '').trim();
  const applicantName = String(formData.get('applicant_name') ?? '').trim();
  const applicantEmail = String(formData.get('applicant_email') ?? '').trim();
  const applicantPhone = String(formData.get('applicant_phone') ?? '').trim() || null;

  if (!jobId || !applicantName || !applicantEmail) {
    return { ok: false, error: 'Name, email, and role are required.' };
  }

  const admin = createAdminClient();
  const { data: job, error: jobErr } = await admin
    .from('career_jobs')
    .select('id, application_fields')
    .eq('id', jobId)
    .maybeSingle();

  if (jobErr || !job) {
    return { ok: false, error: 'Job posting not found.' };
  }

  const fields = (job.application_fields ?? []) as CareerFormField[];
  const answers: Record<string, string> = {};
  const uploadedFiles: Array<{
    field_id: string;
    label: string;
    path: string;
    name: string;
  }> = [];

  for (const field of fields) {
    const key = `custom_${field.id}`;
    if (field.type === 'file') {
      const file = formData.get(key);
      if (file instanceof File && file.size > 0) {
        if (file.size > 10 * 1024 * 1024) {
          return { ok: false, error: `${field.label} exceeds 10 MB.` };
        }
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `${jobId}/${Date.now()}-${field.id}-${safeName}`;
        const buf = Buffer.from(await file.arrayBuffer());
        const { error: upErr } = await admin.storage
          .from('job-applications')
          .upload(path, buf, { contentType: file.type || 'application/octet-stream' });

        if (upErr) {
          return { ok: false, error: `Upload failed for ${field.label}.` };
        }

        uploadedFiles.push({
          field_id: field.id,
          label: field.label,
          path,
          name: file.name,
        });
      } else if (field.required) {
        return { ok: false, error: `Please upload ${field.label}.` };
      }
    } else {
      const val = String(formData.get(key) ?? '').trim();
      if (field.required && !val) {
        return { ok: false, error: `${field.label} is required.` };
      }
      answers[field.label] = val;
    }
  }

  const { error: insErr } = await admin.from('job_applications').insert({
    job_id: jobId,
    applicant_name: applicantName,
    applicant_email: applicantEmail,
    applicant_phone: applicantPhone,
    answers,
    uploaded_files: uploadedFiles,
  });

  if (insErr) {
    return { ok: false, error: 'Could not save application.' };
  }

  return { ok: true };
}