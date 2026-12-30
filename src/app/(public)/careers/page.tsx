import type { Metadata } from 'next';
import { CareersBoard } from '@/components/careers/careers-board';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedJobs } from '@/lib/careers';
import { parsePageParam } from '@/lib/pagination';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 6;

export const metadata: Metadata = {
  title: 'Careers | Croloft',
  description: 'Explore open engineering, design, and operations roles at Croloft.',
};

interface Props {
  searchParams: Promise<{
    q?: string;
    department?: string;
    location?: string;
    page?: string;
  }>;
}

export default async function PublicCareersPage({ searchParams }: Props) {
  const { q = '', department = 'all', location = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedJobs({
    q,
    department,
    location,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const extraParams: Record<string, string | undefined> = {};
  if (q.trim()) extraParams.q = q.trim();
  if (department && department !== 'all') extraParams.department = department;
  if (location.trim()) extraParams.location = location.trim();

  return (
    <CareersBoard
      jobs={items}
      totalCount={totalCount}
      initialQuery={q}
      initialDepartment={department}
      initialLocation={location}
      pagination={
        <Pagination
          basePath="/careers"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}