import { ProductNewsFeed } from '@/components/product-news/product-news-feed';
import { getPublishedProductNews } from '@/lib/product-news';

export const revalidate = 300;

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function PublicProductNewsPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const items = await getPublishedProductNews({
    surface: 'public',
    category,
    q,
  });

  return (
    <ProductNewsFeed
      eyebrow="Changelog & Releases"
      title="Product News"
      subtitle="Platform updates, SDK releases, API improvements, and security notices."
      basePath="/news/product"
      items={items}
      category={category}
      q={q}
    />
  );
}