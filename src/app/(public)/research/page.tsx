import { ResearchFeed } from '@/components/research/research-feed';
import { getPublishedResearchPapers } from '@/lib/research-papers';

export const revalidate = 300;

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function PublicResearchPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const items = await getPublishedResearchPapers({
    surface: 'public',
    category,
    q,
  });

  return (
    <ResearchFeed
      eyebrow="Publications & Whitepapers"
      title="Research Papers"
      subtitle="Technical studies, architecture notes, and applied research from Croloft."
      basePath="/research"
      items={items}
      category={category}
      q={q}
    />
  );
}