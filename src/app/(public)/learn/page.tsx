import { LearnFeed } from '@/components/learn/learn-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedLearnArticles } from '@/lib/learn-articles';
import { parsePageParam } from '@/lib/pagination';

export const revalidate = 300;

const PAGE_SIZE = 6;

interface Props {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}

export default async function PublicLearnPage({ searchParams }: Props) {
  const { category = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  // Ideal: update getPublishedLearnArticles to accept page & pageSize and return { items, totalCount }
  const result = await getPublishedLearnArticles({
    surface: 'public',
    category,
    q,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const items = Array.isArray(result) ? result : result.items;
  const totalItems = Array.isArray(result) ? result.length : result.totalCount;

  const extraParams: Record<string, string | undefined> = {};
  if (category && category !== 'all') extraParams.category = category;
  if (q.trim()) extraParams.q = q.trim();

  return (
    <>
      <LearnFeed
        eyebrow="Guides & Knowledge Base"
        title="Learn"
        subtitle="Helpful articles, practical tutorials, and architecture insights from the Croloft team."
        basePath="/learn"
        items={items}
        category={category}
        q={q}
      />

      <Pagination
        basePath="/learn"
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={PAGE_SIZE}
        extraParams={extraParams}
      />
    </>
  );
}