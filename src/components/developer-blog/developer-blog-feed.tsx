import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  DEVELOPER_BLOG_CATEGORIES,
  type DeveloperBlogPost,
} from '@/lib/developer-blog';
import '@/components/product-news/product-news.css';

interface Props {
  title: string;
  subtitle: string;
  eyebrow: string;
  basePath: string;
  items: DeveloperBlogPost[];
  category: string;
  q: string;
  currentPage?: number;
  pagination?: ReactNode;
}

function formatDate(iso: string | null) {
  if (!iso) return 'Unscheduled';
  return new Date(iso).toLocaleDateString('en-ZA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function BlogCard({
  item,
  basePath,
}: {
  item: DeveloperBlogPost;
  basePath: string;
}) {
  return (
    <Link href={`${basePath}/${item.slug}`} className="clx-pn-card">
      {item.cover_image_url && (
        <div className="clx-pn-media">
          <img src={item.cover_image_url} alt={item.title} loading="lazy" />
        </div>
      )}
      <div className="clx-pn-card-body">
        <div>
          <div className="clx-pn-meta">
            <span className="clx-pn-tag">{item.category}</span>
            <span>By {item.author_name}</span>
          </div>
          <h2 className="clx-pn-card-title">{item.title}</h2>
          <p className="clx-pn-summary">{item.summary}</p>
        </div>
        <time dateTime={item.published_at ?? undefined} className="clx-pn-meta">
          {formatDate(item.published_at)}
        </time>
      </div>
    </Link>
  );
}

export function DeveloperBlogFeed({
  title,
  subtitle,
  eyebrow,
  basePath,
  items,
  category,
  q,
  currentPage = 1,
  pagination,
}: Props) {
  const showFeaturedSection = currentPage === 1;
  const featuredIds = new Set(
    showFeaturedSection
      ? items
          .filter((i) => i.is_featured)
          .slice(0, 3)
          .map((i) => i.id)
      : []
  );
  const featuredItems = items.filter((i) => featuredIds.has(i.id));
  const regularItems = items.filter((i) => !featuredIds.has(i.id));

  return (
    <main className="clx-pn-wrap">
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">{eyebrow}</p>
          <h1 className="clx-pn-title">{title}</h1>
          <p className="clx-pn-subtitle">{subtitle}</p>
        </div>
      </header>

      <form className="clx-pn-controls" method="GET">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search posts or authors..."
          className="clx-pn-input"
          aria-label="Search developer blog"
        />
        <select
          name="category"
          defaultValue={category}
          className="clx-pn-select"
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {DEVELOPER_BLOG_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button type="submit" className="clx-pn-btn">
          Apply
        </button>
      </form>

      {items.length === 0 ? (
        <p className="clx-pn-subtitle">No published developer blog posts found.</p>
      ) : (
        <>
          {featuredItems.length > 0 && (
            <section aria-label="Featured developer blog posts">
              <h2 className="clx-pn-section-heading">Highlights</h2>
              <div className="clx-pn-featured-grid">
                {featuredItems.map((item) => (
                  <BlogCard key={item.id} item={item} basePath={basePath} />
                ))}
              </div>
            </section>
          )}

          {regularItems.length > 0 && (
            <section aria-label="All developer blog posts">
              {featuredItems.length > 0 && (
                <h2 className="clx-pn-section-heading">Latest Posts</h2>
              )}
              <div className="clx-pn-grid">
                {regularItems.map((item) => (
                  <BlogCard key={item.id} item={item} basePath={basePath} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {pagination}
    </main>
  );
}