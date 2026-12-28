import { CaseStudiesFeed } from '@/components/case-studies/case-studies-feed';
import { getPublishedCaseStudies } from '@/lib/case-studies';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; industry?: string; q?: string }>;
}

export default async function ConsoleCaseStudiesPage({ searchParams }: Props) {
  const { category = 'all', industry = 'all', q = '' } = await searchParams;
  const items = await getPublishedCaseStudies({
    surface: 'console',
    category,
    industry,
    q,
  });

  return (
    <CaseStudiesFeed
      eyebrow="Client Benchmarks"
      title="Case Studies"
      subtitle="Reference implementations and outcomes from across Croloft clients."
      basePath="/console/case-studies"
      items={items}
      category={category}
      industry={industry}
      q={q}
    />
  );
}