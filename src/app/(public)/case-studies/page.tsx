import { CaseStudiesFeed } from '@/components/case-studies/case-studies-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedCaseStudies } from '@/lib/case-studies';
import { parsePageParam } from '@/lib/pagination';

export const revalidate = 300;

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<{
    category?: string;
    industry?: string;
    q?: string;
    page?: string;
  }>;
}

export default async function PublicCaseStudiesPage({ searchParams }: Props) {
  const {
    category = 'all',
    industry = 'all',
    q = '',
    page,
  } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedCaseStudies({
    surface: 'public',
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
      eyebrow="Client Work & Outcomes"
      title="Case Studies"
      subtitle="Real deployments, architecture breakdowns, and measurable results across businesses and institutions."
      basePath="/case-studies"
      items={items}
      category={category}
      industry={industry}
      q={q}
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/case-studies"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}