import { CaseStudiesFeed } from '@/components/case-studies/case-studies-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedCaseStudies } from '@/lib/case-studies';
import { parsePageParam } from '@/lib/pagination';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<{
    category?: string;
    industry?: string;
    q?: string;
    page?: string;
  }>;
}

export default async function ConsoleCaseStudiesPage({ searchParams }: Props) {
  const {
    category = 'all',
    industry = 'all',
    q = '',
    page,
  } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedCaseStudies({
    surface: 'console',
    category,
    industry,
    q,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const extraParams: Record<string, string | undefined> = {};
  if (category && category !== 'all') extraParams.category = category;
  if (industry && industry !== 'all') extraParams.industry = industry;
  if (q.trim()) extraParams.q = q.trim();

  return (
    <CaseStudiesFeed
      eyebrow="Client Benchmarks"
      title="Case Studies"
      subtitle="Reference implementations and outcomes from across Croloft clients."
      basePath="/console/case-studies"
      items={items}
      category={category}
      industry={industry}
      q={q}
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/console/case-studies"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}