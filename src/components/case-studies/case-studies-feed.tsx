import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  CASE_STUDY_CATEGORIES,
  CASE_STUDY_INDUSTRIES,
  type CaseStudyItem,
} from '@/lib/case-studies';
import '@/components/product-news/product-news.css';

interface Props {
  title: string;
  subtitle: string;
  eyebrow: string;
  basePath: string;
  items: CaseStudyItem[];
  category: string;
  industry: string;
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

function CaseStudyCard({
  item,
  basePath,
}: {
  item: CaseStudyItem;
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
            <span>{item.client_name}</span>
            <span>• {item.industry}</span>
          </div>
          <h2 className="clx-pn-card-title">{item.title}</h2>
          <p className="clx-pn-summary">{item.summary}</p>
        </div>
        <div className="clx-pn-meta">
          <span>{formatDate(item.published_at)}</span>
          {item.outcome_metric && <span>• {item.outcome_metric}</span>}
        </div>
      </div>
    </Link>
  );
}

export function CaseStudiesFeed({
  title,
  subtitle,
  eyebrow,
  basePath,
  items,
  category,
  industry,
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
          placeholder="Search client, industry, or project..."
          className="clx-pn-input"
          aria-label="Search case studies"
        />
        <select
          name="industry"
          defaultValue={industry}
          className="clx-pn-select"
          aria-label="Filter by industry"
        >
          <option value="all">All industries</option>
          {CASE_STUDY_INDUSTRIES.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
        <select
          name="category"
          defaultValue={category}
          className="clx-pn-select"
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {CASE_STUDY_CATEGORIES.map((cat) => (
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
        <p className="clx-pn-subtitle">No published case studies match that filter.</p>
      ) : (
        <>
          {featuredItems.length > 0 && (
            <section aria-label="Featured case studies">
              <h2 className="clx-pn-section-heading">Highlights</h2>
              <div className="clx-pn-featured-grid">
                {featuredItems.map((item) => (
                  <CaseStudyCard key={item.id} item={item} basePath={basePath} />
                ))}
              </div>
            </section>
          )}

          {regularItems.length > 0 && (
            <section aria-label="All case studies">
              {featuredItems.length > 0 && (
                <h2 className="clx-pn-section-heading">All Case Studies</h2>
              )}
              <div className="clx-pn-grid">
                {regularItems.map((item) => (
                  <CaseStudyCard key={item.id} item={item} basePath={basePath} />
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