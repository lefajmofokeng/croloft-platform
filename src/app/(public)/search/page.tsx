import Link from 'next/link';
import { runGlobalSearch } from '@/lib/global-search';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ q?: string; type?: string }>;
}

const FILTER_TYPES = [
  'all',
  'Learn',
  'Product News',
  'Company News',
  'Research Paper',
  'Developer Blog',
  'Changelog',
  'Case Study',
  'Page',
];

export default async function SearchPage({ searchParams }: Props) {
  const { q = '', type = 'all' } = await searchParams;
  const { items, totalCount } = await runGlobalSearch(q, {
    limit: 50,
    type,
  });

  return (
    <main
      style={{
        maxWidth: 960,
        margin: '0 auto',
        padding: '96px 20px 64px',
        fontFamily: 'var(--font-circular-mix, "CircularProductMix", system-ui, sans-serif)',
      }}
    >
      <h1 style={{ fontSize: 32, margin: '0 0 8px' }}>Search</h1>
      <p style={{ color: '#64748b', margin: '0 0 24px' }}>
        {q.trim()
          ? `${totalCount} result${totalCount === 1 ? '' : 's'} for "${q.trim()}"`
          : 'Search across Learn, Product News, Company News, Research Papers, and pages.'}
      </p>

      <form
        method="GET"
        action="/search"
        style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 28 }}
      >
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search products, news, research, articles..."
          style={{
            flex: 1,
            minWidth: 220,
            padding: '10px 14px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            fontSize: 15,
          }}
        />
        <select
          name="type"
          defaultValue={type}
          style={{
            padding: '10px 12px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            fontSize: 14,
          }}
        >
          {FILTER_TYPES.map((t) => (
            <option key={t} value={t}>
              {t === 'all' ? 'All content' : t}
            </option>
          ))}
        </select>
        <button
          type="submit"
          style={{
            padding: '10px 20px',
            borderRadius: 8,
            border: 'none',
            background: '#080d1b',
            color: '#fff',
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          Search
        </button>
      </form>

      {items.length === 0 ? (
        <p style={{ color: '#64748b' }}>
          No matching results found. Try a different keyword or filter.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              style={{
                display: 'flex',
                gap: 16,
                padding: 16,
                borderRadius: 10,
                border: '1px solid #e2e8f0',
                textDecoration: 'none',
                color: 'inherit',
                background: '#fff',
              }}
            >
              {item.showImage && item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  style={{
                    width: 88,
                    height: 66,
                    borderRadius: 6,
                    objectFit: 'cover',
                    flexShrink: 0,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 88,
                    height: 66,
                    borderRadius: 6,
                    background: '#f1f5f9',
                    flexShrink: 0,
                  }}
                  aria-hidden="true"
                />
              )}
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: '#0077cc',
                      background: '#e0f2fe',
                      padding: '2px 7px',
                      borderRadius: 4,
                    }}
                  >
                    {item.type}
                  </span>
                  {item.category && (
                    <span style={{ fontSize: 12, color: '#64748b' }}>
                      {item.category}
                    </span>
                  )}
                </div>
                <h2 style={{ fontSize: 17, margin: '0 0 4px', color: '#0f172a' }}>
                  {item.title}
                </h2>
                {item.excerpt && (
                  <p style={{ fontSize: 14, margin: 0, color: '#475569' }}>
                    {item.excerpt}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}