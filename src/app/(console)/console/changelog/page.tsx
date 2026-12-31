import { ChangelogList } from '@/components/changelog/changelog-list';
import { getPublishedChangelogEntries } from '@/lib/changelog';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 15;

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function ConsoleChangelogPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const { items, totalCount, hasMore } = await getPublishedChangelogEntries({
    surface: 'console',
    category,
    q,
    offset: 0,
    limit: PAGE_SIZE,
  });

  return (
    <ChangelogList
      eyebrow="Client Release Notes"
      title="Changelog"
      subtitle="Track every version shipped to your client console and connected services."
      surface="console"
      entries={items}
      totalCount={totalCount}
      initialHasMore={hasMore}
      pageSize={PAGE_SIZE}
      category={category}
      q={q}
    />
  );
}