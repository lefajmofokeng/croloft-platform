import { LearnFeed } from '@/components/learn/learn-feed';
import { getPublishedLearnArticles } from '@/lib/learn-articles';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function ConsoleLearnPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const items = await getPublishedLearnArticles({
    surface: 'console',
    category,
    q,
  });

  return (
    <LearnFeed
      eyebrow="Client Resources"
      title="Learn"
      subtitle="Guides, walkthroughs, and helpful articles for your account and team."
      basePath="/console/learn"
      items={items}
      category={category}
      q={q}
    />
  );
}