import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JobDetailFlow } from '@/components/careers/job-detail-flow';
import { getPublishedJobBySlug } from '@/lib/careers';
import { submitJobApplicationAction } from './actions';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await getPublishedJobBySlug(slug);
  if (!job) return { title: 'Role Not Found | Careers' };
  return {
    title: `${job.title} | Croloft Careers`,
    description: job.summary,
    openGraph: { title: job.title, description: job.summary, type: 'website' },
  };
}

export default async function PublicJobDetailPage({ params }: Props) {
  const { slug } = await params;
  const job = await getPublishedJobBySlug(slug);
  if (!job) notFound();

  return <JobDetailFlow job={job} submitAction={submitJobApplicationAction} />;
}