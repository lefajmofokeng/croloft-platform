import type { Metadata } from 'next';
import { ChangelogList } from '@/components/changelog/changelog-list';
import { getPublishedChangelogEntries } from '@/lib/changelog';

export const revalidate = 300;

const PAGE_SIZE = 15;

export const metadata: Metadata = {
  title: 'Changelog | Croloft',
  description:
    'Release history, version updates, fixes, and platform improvements.',
};

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function PublicChangelogPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const { items, totalCount, hasMore } = await getPublishedChangelogEntries({
    surface: 'public',
    category,
    q,
    offset: 0,
    limit: PAGE_SIZE,
  });

  return (
    <ChangelogList
      eyebrow="Release History"
      title="Changelog"
      subtitle="Chronological log of versions, features, improvements, and fixes."
      surface="public"
      entries={items}
      totalCount={totalCount}
      initialHasMore={hasMore}
      pageSize={PAGE_SIZE}
      category={category}
      q={q}
    />
  );
}