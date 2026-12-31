import { ChangelogList } from '@/components/changelog/changelog-list';
import { getPublishedChangelogEntries } from '@/lib/changelog';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 15;

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function DeveloperChangelogPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const { items, totalCount, hasMore } = await getPublishedChangelogEntries({
    surface: 'developer',
    category,
    q,
    offset: 0,
    limit: PAGE_SIZE,
  });

  return (
    <ChangelogList
      eyebrow="Developer Console"
      title="Changelog"
      subtitle="Releases, SDK/API changes, and migration notes targeted to developers."
      surface="developer"
      entries={items}
      totalCount={totalCount}
      initialHasMore={hasMore}
      pageSize={PAGE_SIZE}
      category={category}
      q={q}
    />
  );
}