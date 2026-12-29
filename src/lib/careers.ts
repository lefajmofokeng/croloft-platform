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
  Array<JobApplicationRecord & { job_title?: string }>
> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('job_applications')
    .select('*, career_jobs(title)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getApplicationsAdmin error:', error.message);
    return [];
  }

  return (data ?? []).map((row: Record<string, unknown>) => ({
    ...(row as unknown as JobApplicationRecord),
    job_title:
      (row.career_jobs as { title?: string } | null)?.title ?? 'Role',
  }));
}