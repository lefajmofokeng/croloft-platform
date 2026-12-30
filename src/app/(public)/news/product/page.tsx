import { ProductNewsFeed } from '@/components/product-news/product-news-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedProductNews } from '@/lib/product-news';
import { parsePageParam } from '@/lib/pagination';

export const revalidate = 300;

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}

export default async function PublicProductNewsPage({ searchParams }: Props) {
  const { category = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedProductNews({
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
    <ProductNewsFeed
      eyebrow="Changelog & Releases"
      title="Product News"
      subtitle="Platform updates, SDK releases, API improvements, and security notices."
      basePath="/news/product"
      items={items}
      category={category}
      q={q}
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/news/product"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}