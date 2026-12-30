import Link from 'next/link';
import type { CaseStudyItem } from '@/lib/case-studies';
import '@/components/product-news/product-news.css';

interface Props {
  items: CaseStudyItem[];
  basePath: string;
}

function formatDate(iso: string | null) {
  if (!iso) return 'Unscheduled';
  return new Date(iso).toLocaleDateString('en-ZA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function RelatedCaseStudies({ items, basePath }: Props) {
  if (items.length === 0) return null;

  return (
    <section aria-label="Related case studies" style={{ marginTop: 48 }}>
      <h2 className="clx-pn-section-heading">Related Case Studies</h2>
      <div className="clx-pn-grid">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`${basePath}/${item.slug}`}
            className="clx-pn-card"
          >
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
                  <span>{item.client_name}</span>
                  <span>• {item.industry}</span>
                </div>
                <h3 className="clx-pn-card-title">{item.title}</h3>
                <p className="clx-pn-summary">{item.summary}</p>
              </div>
              <div className="clx-pn-meta">
                <span>{formatDate(item.published_at)}</span>
                {item.outcome_metric && <span>• {item.outcome_metric}</span>}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}