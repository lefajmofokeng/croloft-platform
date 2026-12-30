import Link from 'next/link';
import type { LearnArticleItem } from '@/lib/learn-articles';
import '@/components/product-news/product-news.css';

interface Props {
  articles: LearnArticleItem[];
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

export function RelatedLearnArticles({ articles, basePath }: Props) {
  if (articles.length === 0) return null;

  return (
    <section aria-label="Related articles" className="clx-pn-wrap">
      <h2 className="clx-pn-section-heading">Related Articles</h2>
      <div className="clx-pn-grid">
        {articles.map((item) => (
          <Link key={item.id} href={`${basePath}/${item.slug}`} className="clx-pn-card">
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
                  <span>By {item.author_name}</span>
                </div>
                <h3 className="clx-pn-card-title">{item.title}</h3>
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
        ))}
      </div>
    </section>
  );
}