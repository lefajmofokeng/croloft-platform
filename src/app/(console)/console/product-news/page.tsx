import { ProductNewsFeed } from '@/components/product-news/product-news-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedProductNews } from '@/lib/product-news';
import { parsePageParam } from '@/lib/pagination';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 3;

interface Props {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}

export default async function ConsoleProductNewsPage({ searchParams }: Props) {
  const { category = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedProductNews({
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
    <ProductNewsFeed
      eyebrow="Client Updates"
      title="Product News"
      subtitle="Releases, console improvements, and operational notices for your account."
      basePath="/console/product-news"
      items={items}
      category={category}
      q={q}
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/console/product-news"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}