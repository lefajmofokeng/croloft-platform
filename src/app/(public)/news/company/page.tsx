import { CompanyNewsFeed } from '@/components/company-news/company-news-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedCompanyNews } from '@/lib/company-news';
import { parsePageParam } from '@/lib/pagination';

export const revalidate = 300;

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}

export default async function PublicCompanyNewsPage({ searchParams }: Props) {
  const { category = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedCompanyNews({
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
    <CompanyNewsFeed
      eyebrow="Announcements & Stories"
      title="Company News"
      subtitle="Partnerships, company milestones, and stories from across Croloft."
      basePath="/news/company"
      items={items}
      category={category}
      q={q}
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/news/company"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}