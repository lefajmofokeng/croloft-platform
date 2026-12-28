import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShareBar } from '@/components/share-bar';
import {
  formatEventDateRange,
  formatEventStatusLabel,
  getEventBySlug,
  getEventStatus,
} from '@/lib/events';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function DeveloperEventDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getEventBySlug(slug, 'developer');
  if (!item) notFound();

  const status = getEventStatus(item.start_date, item.end_date);
  const statusColor =
    status === 'ongoing' ? '#059669' : status === 'upcoming' ? '#0091ff' : '#6b7280';

  return (
    <main className="clx-pn-wrap">
      <Link href="/developers/events" className="clx-pn-back">
        ← Back to Developer Events
      </Link>
      <header className="clx-pn-header">
        <div>
          <div className="clx-pn-meta">
            <span className="clx-pn-tag">{item.category}</span>
            <span style={{ fontWeight: 700, color: statusColor }}>
              • {formatEventStatusLabel(status)}
            </span>
            <span>{formatEventDateRange(item.start_date, item.end_date)}</span>
            {item.location && <span>• {item.location}</span>}
          </div>
          <h1 className="clx-pn-title">{item.title}</h1>
          <p className="clx-pn-subtitle">{item.summary}</p>
        </div>
        {item.event_url && status !== 'ended' && (
          <a
            href={item.event_url}
            target="_blank"
            rel="noopener noreferrer"
            className="clx-pn-btn"
          >
            Open Event Link
          </a>
        )}
      </header>

      <ShareBar
        title={item.title}
        summary={item.summary}
        sharePath={item.audience === 'public' || item.audience === 'both' ? `/events/${item.slug}` : undefined}
      />

      {item.cover_image_url && (
        <div
          className="clx-pn-media"
          style={{ marginTop: 20, borderRadius: 6, border: '1px solid #dde3ec' }}
        >
          <img src={item.cover_image_url} alt={item.title} />
        </div>
      )}

      <article className="clx-pn-article">{item.body}</article>
    </main>
  );
}