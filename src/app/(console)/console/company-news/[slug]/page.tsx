import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCompanyNewsBySlug } from '@/lib/company-news';
import '@/components/product-news/product-news.css';
import { ShareBar } from '@/components/share-bar';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ConsoleCompanyNewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getCompanyNewsBySlug(slug, 'console');
  if (!item) notFound();

  return (
    <main className="clx-pn-wrap">
      <Link href="/console/company-news" className="clx-pn-back">
        ← Back to Company News
      </Link>
      <header className="clx-pn-header">

        <ShareBar
          title={item.title}
          summary={item.summary}
          sharePath={item.audience !== 'console' ? `/news/company/${item.slug}` : undefined}
        />
        
        <div>
          <div className="clx-pn-meta">
            <span className="clx-pn-tag">{item.category}</span>
            {item.published_at && (
              <span>
                {new Date(item.published_at).toLocaleDateString('en-ZA', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            )}
          </div>
          <h1 className="clx-pn-title">{item.title}</h1>
          <p className="clx-pn-subtitle">{item.summary}</p>
        </div>
      </header>

      {item.cover_image_url && (
        <div className="clx-pn-media" style={{ marginTop: 20, borderRadius: 6, border: '1px solid #dde3ec' }}>
          <img src={item.cover_image_url} alt={item.title} />
        </div>
      )}

      <article className="clx-pn-article">{item.body}</article>
    </main>
  );
}