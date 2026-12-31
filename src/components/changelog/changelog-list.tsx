'use client';

import { useEffect, useState } from 'react';
import {
  CHANGELOG_CATEGORIES,
  formatChangelogDate,
  type ChangelogEntry,
} from '@/lib/changelog-shared';
import '@/app/(public)/changelog/changelog.css';

interface Props {
  eyebrow: string;
  title: string;
  subtitle: string;
  surface: 'public' | 'console' | 'developer';
  entries: ChangelogEntry[];
  totalCount: number;
  initialHasMore: boolean;
  pageSize?: number;
  category: string;
  q: string;
}

function ChangelogRow({ entry }: { entry: ChangelogEntry }) {
  const [expanded, setExpanded] = useState(false);

  const sections = [
    { label: 'New Features', value: entry.new_features },
    { label: 'Improvements', value: entry.improvements },
    { label: 'Bug Fixes', value: entry.bug_fixes },
    { label: "What's New", value: entry.whats_new },
    { label: 'What Changed', value: entry.what_changed },
    { label: 'Who It Affected', value: entry.who_it_affected },
    { label: 'Why It Matters', value: entry.why_it_matters },
  ].filter((s) => Boolean(s.value && s.value.trim()));

  return (
    <article className="clx-cl-row">
      <div className="clx-cl-date-col">
        <time className="clx-cl-date" dateTime={entry.release_date}>
          {formatChangelogDate(entry.release_date)}
        </time>
        <span className="clx-cl-category">{entry.category}</span>
      </div>

      <div>
        <div className="clx-cl-top">
          <h2 className="clx-cl-entry-title">{entry.title}</h2>
          <span className="clx-cl-version">{entry.version_tag}</span>
        </div>

        <p className="clx-cl-excerpt">{entry.excerpt}</p>

        {sections.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="clx-cl-toggle"
            aria-expanded={expanded}
          >
            {expanded ? 'Hide details −' : 'View details +'}
          </button>
        )}

        {expanded && sections.length > 0 && (
          <div className="clx-cl-details">
            {sections.map((section) => (
              <div key={section.label} className="clx-cl-section">
                <h3 className="clx-cl-section-title">{section.label}</h3>
                <p className="clx-cl-section-body">{section.value}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function ChangelogList({
  eyebrow,
  title,
  subtitle,
  surface,
  entries,
  totalCount,
  initialHasMore,
  pageSize = 15,
  category,
  q,
}: Props) {
  const [items, setItems] = useState<ChangelogEntry[]>(entries);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setItems(entries);
    setHasMore(initialHasMore);
    setErrorMsg(null);
  }, [entries, initialHasMore, category, q, surface]);

  async function handleShowMore() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setErrorMsg(null);

    try {
      const params = new URLSearchParams({
        surface,
        category,
        q,
        offset: String(items.length),
        limit: String(pageSize),
      });

      const res = await fetch(`/api/changelog?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error('Could not load more changelog entries.');
      }

      const data = (await res.json()) as {
        items?: ChangelogEntry[];
        hasMore?: boolean;
      };

      const nextItems = Array.isArray(data.items) ? data.items : [];
      setItems((prev) => {
        const seen = new Set(prev.map((row) => row.id));
        const deduped = nextItems.filter((row) => !seen.has(row.id));
        return [...prev, ...deduped];
      });
      setHasMore(Boolean(data.hasMore) && nextItems.length > 0);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to load more changelog entries.'
      );
    } finally {
      setLoadingMore(false);
    }
  }

  const remaining = Math.max(0, totalCount - items.length);

  return (
    <main className="clx-cl-wrap">
      <header className="clx-cl-header">
        <div>
          <p className="clx-cl-eyebrow">{eyebrow}</p>
          <h1 className="clx-cl-title">{title}</h1>
          <p className="clx-cl-subtitle">{subtitle}</p>
        </div>
      </header>

      <form className="clx-cl-controls" method="GET">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search versions or updates..."
          className="clx-cl-input"
          aria-label="Search changelog"
        />
        <select
          name="category"
          defaultValue={category}
          className="clx-cl-select"
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {CHANGELOG_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button type="submit" className="clx-cl-btn">
          Apply
        </button>
      </form>

      {items.length === 0 ? (
        <p className="clx-cl-subtitle">
          No published changelog entries match that filter.
        </p>
      ) : (
        <>
          <section className="clx-cl-list" aria-label="Changelog entries">
            {items.map((entry) => (
              <ChangelogRow key={entry.id} entry={entry} />
            ))}
          </section>

          <div
            style={{
              marginTop: 24,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {hasMore && (
              <button
                type="button"
                onClick={handleShowMore}
                disabled={loadingMore}
                className="clx-cl-btn"
              >
                {loadingMore
                  ? 'Loading...'
                  : remaining > 0
                    ? `Show more (${remaining} left)`
                    : 'Show more'}
              </button>
            )}
            {errorMsg && (
              <p className="clx-cl-subtitle" role="alert">
                {errorMsg}
              </p>
            )}
          </div>
        </>
      )}
    </main>
  );
}