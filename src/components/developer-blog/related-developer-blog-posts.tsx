import Link from 'next/link';
import type { DeveloperBlogPost } from '@/lib/developer-blog';
import '@/components/product-news/product-news.css';

interface Props {
  posts: DeveloperBlogPost[];
  basePath: string;
}

export function RelatedDeveloperBlogPosts({ posts, basePath }: Props) {
  if (posts.length === 0) return null;

  return (
    <section aria-label="Related articles" style={{ marginTop: 48 }}>
      <h2 className="clx-pn-section-heading">Related Articles</h2>
      <div className="clx-pn-grid">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`${basePath}/${post.slug}`}
            className="clx-pn-card"
          >
            {post.cover_image_url && (
              <div className="clx-pn-media">
                <img
                  src={post.cover_image_url}
                  alt={post.title}
                  loading="lazy"
                />
              </div>
            )}
            <div className="clx-pn-card-body">
              <div>
                <div className="clx-pn-meta">
                  <span className="clx-pn-tag">{post.category}</span>
                  <span>By {post.author_name}</span>
                </div>
                <h3 className="clx-pn-card-title">{post.title}</h3>
                <p className="clx-pn-summary">{post.summary}</p>
              </div>
              {post.published_at && (
                <div className="clx-pn-meta">
                  <span>
                    {new Date(post.published_at).toLocaleDateString('en-ZA', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}