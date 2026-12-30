import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShareBar } from '@/components/share-bar';
import {
  formatDeveloperEventDateRange,
  formatDeveloperEventStatusLabel,
  getDeveloperEventBySlug,
  getDeveloperEventStatus,
} from '@/lib/developer-events';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function DeveloperEventDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getDeveloperEventBySlug(slug);
  if (!item) notFound();

  const status = getDeveloperEventStatus(item.start_date, item.end_date);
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
              • {formatDeveloperEventStatusLabel(status)}
            </span>
            <span>
              {formatDeveloperEventDateRange(item.start_date, item.end_date)}
            </span>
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
    </main>
  );
}