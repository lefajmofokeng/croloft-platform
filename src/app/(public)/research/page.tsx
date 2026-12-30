import { ResearchFeed } from '@/components/research/research-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedResearchPapers } from '@/lib/research-papers';
import { parsePageParam } from '@/lib/pagination';

export const revalidate = 300;

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}

export default async function PublicResearchPage({ searchParams }: Props) {
  const { category = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedResearchPapers({
    surface: 'public',
    category,
    q,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const extraParams: Record<string, string | undefined> = {};
  if (category && category !== 'all') extraParams.category = category;
  if (q.trim()) extraParams.q = q.trim();

  return (
    <ResearchFeed
      eyebrow="Publications & Whitepapers"
      title="Research Papers"
      subtitle="Technical studies, architecture notes, and applied research from Croloft."
      basePath="/research"
      items={items}
      category={category}
      q={q}
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/research"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}