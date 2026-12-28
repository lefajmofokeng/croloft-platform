import type { Metadata } from 'next';
import { ChangelogList } from '@/components/changelog/changelog-list';
import { getPublishedChangelogEntries } from '@/lib/changelog';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Changelog | Croloft',
  description: 'Release history, version updates, fixes, and platform improvements.',
};

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function PublicChangelogPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const entries = await getPublishedChangelogEntries({
    surface: 'public',
    category,
    q,
  });

  return (
    <ChangelogList
      eyebrow="Release History"
      title="Changelog"
      subtitle="Chronological log of versions, features, improvements, and fixes."
      entries={entries}
      category={category}
      q={q}
    />
  );
}