import { ChangelogList } from '@/components/changelog/changelog-list';
import { getPublishedChangelogEntries } from '@/lib/changelog';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function DeveloperChangelogPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const entries = await getPublishedChangelogEntries({
    surface: 'developer',
    category,
    q,
  });

  return (
    <ChangelogList
      eyebrow="Developer Console"
      title="Changelog"
      subtitle="Releases, SDK/API changes, and migration notes targeted to developers."
      entries={entries}
      category={category}
      q={q}
    />
  );
}