import Link from 'next/link';
import type { CapabilityRecord } from '@/lib/capabilities-shared';
import './capabilities.css';

interface Props {
  eyebrow: string;
  title: string;
  subtitle: string;
  basePath: string;
  items: CapabilityRecord[];
}

export function CapabilityList({
  eyebrow,
  title,
  subtitle,
  basePath,
  items,
}: Props) {
  return (
    <main className="clx-cap-shell">
      <div className="clx-cap-container">
        <p className="clx-cap-eyebrow">{eyebrow}</p>
        <h1 className="clx-cap-title">{title}</h1>
        <p className="clx-cap-subtitle">{subtitle}</p>

        {items.length === 0 ? (
          <div className="clx-cap-section">
            <p className="clx-cap-section-body">
              No published capabilities available on this surface yet.
            </p>
          </div>
        ) : (
          <div className="clx-cap-grid">
            {items.map((item) => (
              <Link
                key={item.id}
                href={`${basePath}/${item.slug}`}
                className="clx-cap-card"
              >
                <div>
                  <h2 className="clx-cap-card-title">{item.title}</h2>
                  <p className="clx-cap-card-desc">{item.short_description}</p>
                </div>
                <span className="clx-cap-card-cta">View details →</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}