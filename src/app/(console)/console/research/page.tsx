import { ResearchFeed } from '@/components/research/research-feed';
import { getPublishedResearchPapers } from '@/lib/research-papers';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function ConsoleResearchPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const items = await getPublishedResearchPapers({
    surface: 'console',
    category,
    q,
  });

  return (
    <ResearchFeed
      eyebrow="Client Research Library"
      title="Research Papers"
      subtitle="Technical briefs, benchmarks, and research notes available to your organization."
      basePath="/console/research"
      items={items}
      category={category}
      q={q}
    />
  );
}