import { CompanyNewsFeed } from '@/components/company-news/company-news-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedCompanyNews } from '@/lib/company-news';
import { parsePageParam } from '@/lib/pagination';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}

export default async function ConsoleCompanyNewsPage({ searchParams }: Props) {
  const { category = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedCompanyNews({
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
    <CompanyNewsFeed
      eyebrow="Client Updates"
      title="Company News"
      subtitle="Partnerships, milestones, and announcements from the Croloft team."
      basePath="/console/company-news"
      items={items}
      category={category}
      q={q}
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/console/company-news"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}