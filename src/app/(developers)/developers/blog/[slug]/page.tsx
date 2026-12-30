import { DeveloperBlogFeed } from '@/components/developer-blog/developer-blog-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedDeveloperBlogPosts } from '@/lib/developer-blog';
import { parsePageParam } from '@/lib/pagination';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}

export default async function DeveloperConsoleBlogPage({ searchParams }: Props) {
  const { category = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedDeveloperBlogPosts({
    surface: 'developer',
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
      eyebrow="Developer Console"
      title="Developer Blog"
      subtitle="Technical writeups, SDK notes, and architecture posts for developers."
      basePath="/developers/blog"
      items={items}
      category={category}
      q={q}
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/developers/blog"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}