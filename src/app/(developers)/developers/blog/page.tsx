import { DeveloperBlogFeed } from '@/components/developer-blog/developer-blog-feed';
import { getPublishedDeveloperBlogPosts } from '@/lib/developer-blog';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function DeveloperConsoleBlogPage({ searchParams }: Props) {
  const { category = 'all', q = '' } = await searchParams;
  const items = await getPublishedDeveloperBlogPosts({
    surface: 'developer',
    category,
    q,
  });

  return (
    <DeveloperBlogFeed
      eyebrow="Developer Console"
      title="Developer Blog"
      subtitle="Technical writeups, SDK notes, and architecture posts for developers."
      basePath="/developers/blog"
      items={items}
      category={category}
      q={q}
    />
  );
}