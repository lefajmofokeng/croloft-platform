import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  COMPANY_NEWS_CATEGORIES,
  type CompanyNewsItem,
} from '@/lib/company-news';
import '@/components/product-news/product-news.css';

interface Props {
  title: string;
  subtitle: string;
  eyebrow: string;
  basePath: string;
  items: CompanyNewsItem[];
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

function CompanyNewsCard({
  item,
  basePath,
}: {
  item: CompanyNewsItem;
  basePath: string;
}) {
  return (
    <Link href={`${basePath}/${item.slug}`} className="clx-pn-card">
      {item.cover_image_url && (
        <div className="clx-pn-media">
          <img
            src={item.cover_image_url}
            alt={item.title}
            loading="lazy"
          />
        </div>
      )}
      <div className="clx-pn-card-body">
        <div>
          <div className="clx-pn-meta">
            <span className="clx-pn-tag">{item.category}</span>
          </div>
          <h2 className="clx-pn-card-title">{item.title}</h2>
          <p className="clx-pn-summary">{item.summary}</p>
        </div>
        <time
          dateTime={item.published_at ?? undefined}
          className="clx-pn-meta"
        >
          {formatDate(item.published_at)}
        </time>
      </div>
    </Link>
  );
}

export function CompanyNewsFeed({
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
          placeholder="Search company news..."
          className="clx-pn-input"
          aria-label="Search company news"
        />
        <select
          name="category"
          defaultValue={category}
          className="clx-pn-select"
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {COMPANY_NEWS_CATEGORIES.map((cat) => (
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
        <p className="clx-pn-subtitle">No published company news found.</p>
      ) : (
        <>
          {featuredItems.length > 0 && (
            <section aria-label="Featured company news">
              <h2 className="clx-pn-section-heading">Highlights</h2>
              <div className="clx-pn-featured-grid">
                {featuredItems.map((item) => (
                  <CompanyNewsCard
                    key={item.id}
                    item={item}
                    basePath={basePath}
                  />
                ))}
              </div>
            </section>
          )}

          {regularItems.length > 0 && (
            <section aria-label="All company news">
              {featuredItems.length > 0 && (
                <h2 className="clx-pn-section-heading">Latest Stories</h2>
              )}
              <div className="clx-pn-grid">
                {regularItems.map((item) => (
                  <CompanyNewsCard
                    key={item.id}
                    item={item}
                    basePath={basePath}
                  />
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