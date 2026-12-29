import type { Metadata } from 'next';
import { CareersBoard } from '@/components/careers/careers-board';
import { getPublishedJobs } from '@/lib/careers';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Careers | Croloft',
  description: 'Explore open engineering, design, and operations roles at Croloft.',
};

export default async function PublicCareersPage() {
  const jobs = await getPublishedJobs();
  return <CareersBoard jobs={jobs} />;
}