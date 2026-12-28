import { DeveloperBlogFeed } from '@/components/developer-blog/developer-blog-feed';
import { getPublishedDeveloperBlogPosts } from '@/lib/developer-blog';

export const revalidate = 300;

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function PublicDeveloperBlogPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const items = await getPublishedDeveloperBlogPosts({
    surface: 'public',
    category,
    q,
  });

  return (
    <DeveloperBlogFeed
      eyebrow="Engineering & APIs"
      title="Developer Blog"
      subtitle="Deep dives, API updates, SDK notes, and engineering posts from Croloft."
      basePath="/developer-blog"
      items={items}
      category={category}
      q={q}
    />
  );
}