import { CompanyNewsFeed } from '@/components/company-news/company-news-feed';
import { getPublishedCompanyNews } from '@/lib/company-news';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function ConsoleCompanyNewsPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const items = await getPublishedCompanyNews({
    surface: 'console',
    category,
    q,
  });

  return (
    <CompanyNewsFeed
      eyebrow="Client Updates"
      title="Company News"
      subtitle="Partnerships, milestones, and announcements from the Croloft team."
      basePath="/console/company-news"
      items={items}
      category={category}
      q={q}
    />
  );
}