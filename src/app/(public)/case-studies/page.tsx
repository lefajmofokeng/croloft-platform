import { CaseStudiesFeed } from '@/components/case-studies/case-studies-feed';
import { getPublishedCaseStudies } from '@/lib/case-studies';

export const revalidate = 300;

interface Props {
  searchParams: Promise<{ category?: string; industry?: string; q?: string }>;
}

export default async function PublicCaseStudiesPage({ searchParams }: Props) {
  const { category = 'all', industry = 'all', q = '' } = await searchParams;
  const items = await getPublishedCaseStudies({
    surface: 'public',
    category,
    industry,
    q,
  });

  return (
    <CaseStudiesFeed
      eyebrow="Client Work & Outcomes"
      title="Case Studies"
      subtitle="Real deployments, architecture breakdowns, and measurable results across businesses and institutions."
      basePath="/case-studies"
      items={items}
      category={category}
      industry={industry}
      q={q}
    />
  );
}