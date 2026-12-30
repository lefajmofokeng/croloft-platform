import { LearnFeed } from '@/components/learn/learn-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedLearnArticles } from '@/lib/learn-articles';
import { parsePageParam } from '@/lib/pagination';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}

export default async function ConsoleLearnPage({ searchParams }: Props) {
  const { category = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedLearnArticles({
    surface: 'console',
    category,
    q,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const extraParams: Record<string, string | undefined> = {};
  if (category && category !== 'all') extraParams.category = category;
  if (q.trim()) extraParams.q = q.trim();

  return (
    <>
      <LearnFeed
        eyebrow="Client Resources"
        title="Learn"
        subtitle="Guides, walkthroughs, and helpful articles for your account and team."
        basePath="/console/learn"
        items={items}
        category={category}
        q={q}
      />

      <Pagination
        basePath="/console/learn"
        currentPage={currentPage}
        totalItems={totalCount}
        pageSize={PAGE_SIZE}
        extraParams={extraParams}
      />
    </>
  );
}