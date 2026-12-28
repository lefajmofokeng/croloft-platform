import Link from 'next/link';
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_LETTERS,
  type GlossaryTermItem,
} from '@/lib/glossary';
import '@/app/(public)/glossary/glossary.css';

interface Props {
  title: string;
  subtitle: string;
  eyebrow: string;
  basePath: string;
  terms: GlossaryTermItem[];
  letter: string;
  category: string;
  q: string;
}

function buildFilterHref(
  basePath: string,
  params: { letter?: string; category?: string; q?: string }
) {
  const sp = new URLSearchParams();
  if (params.letter && params.letter !== 'all') sp.set('letter', params.letter);
  if (params.category && params.category !== 'all') sp.set('category', params.category);
  if (params.q && params.q.trim()) sp.set('q', params.q.trim());
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function GlossaryDirectory({
  title,
  subtitle,
  eyebrow,
  basePath,
  terms,
  letter,
  category,
  q,
}: Props) {
  const grouped = new Map<string, GlossaryTermItem[]>();
  for (const item of terms) {
    const key = item.letter.toUpperCase();
    const bucket = grouped.get(key) ?? [];
    bucket.push(item);
    grouped.set(key, bucket);
  }

  return (
    <main className="clx-gl-wrap">
      <header className="clx-gl-header">
        <div>
          <p className="clx-gl-eyebrow">{eyebrow}</p>
          <h1 className="clx-gl-title">{title}</h1>
          <p className="clx-gl-subtitle">{subtitle}</p>
        </div>
      </header>

      <form className="clx-gl-controls" method="GET">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search terms or definitions..."
          className="clx-gl-input"
          aria-label="Search glossary"
        />
        <select
          name="category"
          defaultValue={category}
          className="clx-gl-select"
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {GLOSSARY_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {letter !== 'all' && <input type="hidden" name="letter" value={letter} />}
        <button type="submit" className="clx-gl-btn">
          Apply
        </button>
      </form>

      <nav className="clx-gl-alpha" aria-label="Alphabetical index">
        <Link
          href={buildFilterHref(basePath, { category, q, letter: 'all' })}
          className="clx-gl-letter-link"
          data-active={letter === 'all'}
        >
          All
        </Link>
        {GLOSSARY_LETTERS.map((ch) => (
          <Link
            key={ch}
            href={buildFilterHref(basePath, { category, q, letter: ch })}
            className="clx-gl-letter-link"
            data-active={letter.toUpperCase() === ch}
          >
            {ch}
          </Link>
        ))}
      </nav>

      {grouped.size === 0 ? (
        <p className="clx-gl-subtitle">No glossary terms match that filter.</p>
      ) : (
        Array.from(grouped.entries()).map(([groupLetter, bucket]) => (
          <section
            key={groupLetter}
            id={`letter-${groupLetter}`}
            className="clx-gl-section"
            aria-label={`Terms starting with ${groupLetter}`}
          >
            <h2 className="clx-gl-letter-heading">{groupLetter}</h2>
            <div className="clx-gl-grid">
              {bucket.map((item) => (
                <article key={item.id} className="clx-gl-card">
                  <div>
                    <span className="clx-gl-category">{item.category}</span>
                    <h3 className="clx-gl-term">{item.term}</h3>
                    <p className="clx-gl-short">{item.short_definition}</p>
                  </div>
                  <Link href={`${basePath}/${item.slug}`} className="clx-gl-link">
                    Full definition →
                  </Link>
                </article>
              ))}
            </div>
          </section>
        ))
      )}
    </main>
  );
}