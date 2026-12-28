import { ProductNewsFeed } from '@/components/product-news/product-news-feed';
import { getPublishedProductNews } from '@/lib/product-news';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function ConsoleProductNewsPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const items = await getPublishedProductNews({
    surface: 'console',
    category,
    q,
  });

  return (
    <ProductNewsFeed
      eyebrow="Client Updates"
      title="Product News"
      subtitle="Releases, console improvements, and operational notices for your account."
      basePath="/console/product-news"
      items={items}
      category={category}
      q={q}
    />
  );
}