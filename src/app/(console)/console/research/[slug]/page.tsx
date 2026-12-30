import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getRelatedResearchPapers,
  getResearchPaperBySlug,
} from '@/lib/research-papers';
import { RelatedResearchPapers } from '@/components/research/related-research-papers';
import '@/components/product-news/product-news.css';
import { ShareBar } from '@/components/share-bar';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ConsoleResearchDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getResearchPaperBySlug(slug, 'console');
  if (!item) notFound();

  const relatedPapers = await getRelatedResearchPapers({
    paperId: item.id,
    category: item.category,
    surface: 'console',
    limit: 4,
  });

  return (
    <main className="clx-pn-wrap">
      <Link href="/console/research" className="clx-pn-back">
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

      <ShareBar
        title={item.title}
        summary={item.summary}
        sharePath={item.audience !== 'console' ? `/research/${item.slug}` : undefined}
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

      <RelatedResearchPapers papers={relatedPapers} basePath="/console/research" />
    </main>
  );
}