import { ChangelogList } from '@/components/changelog/changelog-list';
import { getPublishedChangelogEntries } from '@/lib/changelog';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function ConsoleChangelogPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const entries = await getPublishedChangelogEntries({
    surface: 'console',
    category,
    q,
  });

  return (
    <ChangelogList
      eyebrow="Client Release Notes"
      title="Changelog"
      subtitle="Track every version shipped to your client console and connected services."
      entries={entries}
      category={category}
      q={q}
    />
  );
}