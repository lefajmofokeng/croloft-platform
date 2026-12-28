import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductNewsBySlug } from '@/lib/product-news';
import '@/components/product-news/product-news.css';
import { ShareBar } from '@/components/share-bar';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ConsoleProductNewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getProductNewsBySlug(slug, 'console');
  if (!item) notFound();

  return (
    <main className="clx-pn-wrap">
      <Link href="/console/product-news" className="clx-pn-back">
        ← Back to Product News
      </Link>
      <header className="clx-pn-header">

        <ShareBar
          title={item.title}
          summary={item.summary}
          sharePath={item.audience !== 'console' ? `/news/product/${item.slug}` : undefined}
        />
        
        <div>
          <div className="clx-pn-meta">
            <span className="clx-pn-tag">{item.category}</span>
            {item.version_tag && <span>{item.version_tag}</span>}
          </div>
          <h1 className="clx-pn-title">{item.title}</h1>
          <p className="clx-pn-subtitle">{item.summary}</p>
        </div>
      </header>
      <article className="clx-pn-article">{item.body}</article>
    </main>
  );
}