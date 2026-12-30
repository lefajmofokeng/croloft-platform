import { DeveloperBlogFeed } from '@/components/developer-blog/developer-blog-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedDeveloperBlogPosts } from '@/lib/developer-blog';
import { parsePageParam } from '@/lib/pagination';

export const revalidate = 300;

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}

export default async function PublicDeveloperBlogPage({ searchParams }: Props) {
  const { category = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedDeveloperBlogPosts({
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
    <DeveloperBlogFeed
      eyebrow="Engineering & APIs"
      title="Developer Blog"
      subtitle="Deep dives, API updates, SDK notes, and engineering posts from Croloft."
      basePath="/developer-blog"
      items={items}
      category={category}
      q={q}
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/developer-blog"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}