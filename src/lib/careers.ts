import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { CareerJob, JobApplicationRecord } from './careers-shared';

export {
  CAREER_DEPARTMENTS,
  DEFAULT_APPLICATION_FIELDS,
  VISION_PILLARS,
  slugifyJobTitle,
  splitLines,
  type CareerDetailSection,
  type CareerFieldType,
  type CareerFormField,
  type CareerJob,
  type JobApplicationRecord,
  type isApplicationWindowOpen,
} from './careers-shared';

export async function getPublishedJobs(filters?: {
  title?: string;
  department?: string;
  location?: string;
}): Promise<CareerJob[]> {
  const supabase = await createClient();
  let query = supabase
    .from('career_jobs')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (filters?.department && filters.department !== 'all') {
    query = query.eq('department', filters.department);
  }

  const { data, error } = await query;
  if (error) {
    console.error('getPublishedJobs error:', error.message);
    return [];
  }

  const titleQ = (filters?.title ?? '').trim().toLowerCase();
  const locQ = (filters?.location ?? '').trim().toLowerCase();

  return ((data ?? []) as CareerJob[]).filter((job) => {
    const titleOk = !titleQ || job.title.toLowerCase().includes(titleQ);
    const locOk = !locQ || job.location.toLowerCase().includes(locQ);
    return titleOk && locOk;
  });
}

export async function getPublishedJobBySlug(slug: string): Promise<CareerJob | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('career_jobs')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    console.error('getPublishedJobBySlug error:', error.message);
    return null;
  }
  return (data as CareerJob) ?? null;
}

export async function getAllJobsAdmin(): Promise<CareerJob[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('career_jobs')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('getAllJobsAdmin error:', error.message);
    return [];
  }
  return (data ?? []) as CareerJob[];
}

export async function getJobByIdAdmin(id: string): Promise<CareerJob | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('career_jobs')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getJobByIdAdmin error:', error.message);
    return null;
  }
  return (data as CareerJob) ?? null;
}

export async function getApplicationsAdmin(): Promise<
  Array<
    JobApplicationRecord & {
      job_title: string;
      job_department: string;
      job_location: string;
      required_field_labels: string[];
    }
  >
> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('job_applications')
    .select('*, career_jobs(title, department, location, application_fields)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getApplicationsAdmin error:', error.message);
    return [];
  }

  return (data ?? []).map((row: Record<string, unknown>) => {
    const job = row.career_jobs as {
      title?: string;
      department?: string;
      location?: string;
      application_fields?: Array<{ label?: string; required?: boolean }>;
    } | null;

    const requiredLabels = (job?.application_fields ?? [])
      .filter((f) => f.required && f.label)
      .map((f) => f.label as string);

    return {
      ...(row as unknown as JobApplicationRecord),
      reviewer_notes: String(row.reviewer_notes ?? ''),
      status_history: Array.isArray(row.status_history)
        ? (row.status_history as JobApplicationRecord['status_history'])
        : [],
      job_title: job?.title ?? 'Role',
      job_department: job?.department ?? 'Engineering',
      job_location: job?.location ?? '—',
      required_field_labels: requiredLabels,
    };
  });
}

export async function getApplicationsByEmail(email: string): Promise<
  Array<{
    id: string;
    applicant_name: string;
    applicant_email: string;
    status: JobApplicationRecord['status'];
    status_history: JobApplicationRecord['status_history'];
    created_at: string;
    updated_at: string;
    job_title: string;
    job_slug: string | null;
    job_department: string;
    job_location: string;
    uploaded_count: number;
  }>
> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes('@')) return [];

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('job_applications')
    .select(
      'id, applicant_name, applicant_email, status, status_history, uploaded_files, created_at, updated_at, career_jobs(title, slug, department, location)'
    )
    .ilike('applicant_email', normalized)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getApplicationsByEmail error:', error.message);
    return [];
  }

  return (data ?? []).map((row: Record<string, unknown>) => {
    const job = row.career_jobs as {
      title?: string;
      slug?: string;
      department?: string;
      location?: string;
    } | null;
    const files = Array.isArray(row.uploaded_files) ? row.uploaded_files : [];

    return {
      id: String(row.id),
      applicant_name: String(row.applicant_name),
      applicant_email: String(row.applicant_email),
      status: (row.status as JobApplicationRecord['status']) ?? 'new',
      status_history: Array.isArray(row.status_history)
        ? (row.status_history as JobApplicationRecord['status_history'])
        : [],
      created_at: String(row.created_at),
      updated_at: String(row.updated_at ?? row.created_at),
      job_title: job?.title ?? 'Role',
      job_slug: job?.slug ?? null,
      job_department: job?.department ?? 'Engineering',
      job_location: job?.location ?? '—',
      uploaded_count: files.length,
    };
  });
}