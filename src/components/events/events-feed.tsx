import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  EVENT_CATEGORIES,
  formatEventDateRange,
  formatEventStatusLabel,
  getEventStatus,
  type EventItem,
} from '@/lib/events';
import '@/components/product-news/product-news.css';

interface Props {
  title: string;
  subtitle: string;
  eyebrow: string;
  basePath: string;
  items: EventItem[];
  category: string;
  status: string;
  q: string;
  currentPage?: number;
  pagination?: ReactNode;
}

function getStatusColor(status: 'upcoming' | 'ongoing' | 'ended') {
  if (status === 'ongoing') return '#059669'; // green
  if (status === 'upcoming') return '#0091ff'; // blue
  return '#6b7280'; // muted gray
}

function EventCard({
  item,
  basePath,
}: {
  item: EventItem;
  basePath: string;
}) {
  const status = getEventStatus(item.start_date, item.end_date);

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
            <span
              style={{
                fontWeight: 700,
                color: getStatusColor(status),
              }}
            >
              • {formatEventStatusLabel(status)}
            </span>
          </div>
          <h2 className="clx-pn-card-title">{item.title}</h2>
          <p className="clx-pn-summary">{item.summary}</p>
        </div>
        <div className="clx-pn-meta">
          <span>{formatEventDateRange(item.start_date, item.end_date)}</span>
          {item.location && <span>• {item.location}</span>}
        </div>
      </div>
    </Link>
  );
}

export function EventsFeed({
  title,
  subtitle,
  eyebrow,
  basePath,
  items,
  category,
  status,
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
          placeholder="Search events or locations..."
          className="clx-pn-input"
          aria-label="Search events"
        />
        <select
          name="status"
          defaultValue={status}
          className="clx-pn-select"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="ongoing">Ongoing</option>
          <option value="upcoming">Upcoming</option>
          <option value="ended">Ended</option>
        </select>
        <select
          name="category"
          defaultValue={category}
          className="clx-pn-select"
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {EVENT_CATEGORIES.map((cat) => (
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
        <p className="clx-pn-subtitle">No events match that filter.</p>
      ) : (
        <>
          {featuredItems.length > 0 && (
            <section aria-label="Featured events">
              <h2 className="clx-pn-section-heading">Highlights</h2>
              <div className="clx-pn-featured-grid">
                {featuredItems.map((item) => (
                  <EventCard key={item.id} item={item} basePath={basePath} />
                ))}
              </div>
            </section>
          )}

          {regularItems.length > 0 && (
            <section aria-label="All events">
              {featuredItems.length > 0 && (
                <h2 className="clx-pn-section-heading">All Events</h2>
              )}
              <div className="clx-pn-grid">
                {regularItems.map((item) => (
                  <EventCard key={item.id} item={item} basePath={basePath} />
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