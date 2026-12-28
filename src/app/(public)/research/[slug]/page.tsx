import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getResearchPaperBySlug } from '@/lib/research-papers';
import '@/components/product-news/product-news.css';

export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getResearchPaperBySlug(slug, 'public');
  return item
    ? { title: `${item.title} | Research Papers`, description: item.summary }
    : { title: 'Paper Not Found | Croloft' };
}

export default async function PublicResearchDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getResearchPaperBySlug(slug, 'public');
  if (!item) notFound();

  return (
    <main className="clx-pn-wrap">
      <Link href="/research" className="clx-pn-back">
        ← Back to Research Papers
      </Link>
      <header className="clx-pn-header">
        <div>
          <div className="clx-pn-meta">
            <span className="clx-pn-tag">{item.category}</span>
            <span>By {item.author_name}</span>
            {item.publication_year && <span>{item.publication_year}</span>}
          </div>
          <h1 className="clx-pn-title">{item.title}</h1>
          <p className="clx-pn-subtitle">{item.summary}</p>
        </div>
        {item.paper_url && (
          <a
            href={item.paper_url}
            target="_blank"
            rel="noopener noreferrer"
            className="clx-pn-btn"
          >
            Open Full Paper
          </a>
        )}
      </header>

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