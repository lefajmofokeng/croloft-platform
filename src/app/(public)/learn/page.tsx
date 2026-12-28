import { LearnFeed } from '@/components/learn/learn-feed';
import { getPublishedLearnArticles } from '@/lib/learn-articles';

export const revalidate = 300;

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function PublicLearnPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const items = await getPublishedLearnArticles({
    surface: 'public',
    category,
    q,
  });

  return (
    <LearnFeed
      eyebrow="Guides & Knowledge Base"
      title="Learn"
      subtitle="Helpful articles, practical tutorials, and architecture insights from the Croloft team."
      basePath="/learn"
      items={items}
      category={category}
      q={q}
    />
  );
}