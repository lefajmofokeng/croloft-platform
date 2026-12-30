import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShareBar } from '@/components/share-bar';
import { RelatedDeveloperBlogPosts } from '@/components/developer-blog/related-developer-blog-posts';
import {
  getDeveloperBlogPostBySlug,
  getRelatedDeveloperBlogPosts,
} from '@/lib/developer-blog';
import '@/components/product-news/product-news.css';

export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getDeveloperBlogPostBySlug(slug, 'public');
  if (!item) return { title: 'Post Not Found | Developer Blog' };

  return {
    title: `${item.title} | Developer Blog`,
    description: item.summary,
    openGraph: {
      title: item.title,
      description: item.summary,
      type: 'article',
      ...(item.cover_image_url ? { images: [item.cover_image_url] } : {}),
    },
    twitter: {
      card: item.cover_image_url ? 'summary_large_image' : 'summary',
      title: item.title,
      description: item.summary,
      ...(item.cover_image_url ? { images: [item.cover_image_url] } : {}),
    },
  };
}

export default async function PublicDeveloperBlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getDeveloperBlogPostBySlug(slug, 'public');
  if (!item) notFound();

  const relatedPosts = await getRelatedDeveloperBlogPosts({
    postId: item.id,
    category: item.category,
    surface: 'public',
    limit: 4,
  });

  return (
    <main className="clx-pn-wrap">
      <Link href="/developer-blog" className="clx-pn-back">
        ← Back to Developer Blog
      </Link>
      <header className="clx-pn-header">
        <div>
          <div className="clx-pn-meta">
            <span className="clx-pn-tag">{item.category}</span>
            <span>By {item.author_name}</span>
            {item.published_at && (
              <span>
                {new Date(item.published_at).toLocaleDateString('en-ZA', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            )}
          </div>
          <h1 className="clx-pn-title">{item.title}</h1>
          <p className="clx-pn-subtitle">{item.summary}</p>
        </div>
      </header>

      <ShareBar title={item.title} summary={item.summary} />

      {item.cover_image_url && (
        <div
          className="clx-pn-media"
          style={{ marginTop: 20, borderRadius: 6, border: '1px solid #dde3ec' }}
        >
          <img src={item.cover_image_url} alt={item.title} />
        </div>
      )}

      <article className="clx-pn-article">{item.body}</article>

      <RelatedDeveloperBlogPosts
        posts={relatedPosts}
        basePath="/developer-blog"
      />
    </main>
  );
}