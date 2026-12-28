import { CompanyNewsFeed } from '@/components/company-news/company-news-feed';
import { getPublishedCompanyNews } from '@/lib/company-news';

export const revalidate = 300;

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function PublicCompanyNewsPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const items = await getPublishedCompanyNews({
    surface: 'public',
    category,
    q,
  });

  return (
    <CompanyNewsFeed
      eyebrow="Announcements & Stories"
      title="Company News"
      subtitle="Partnerships, company milestones, and stories from across Croloft."
      basePath="/news/company"
      items={items}
      category={category}
      q={q}
    />
  );
}