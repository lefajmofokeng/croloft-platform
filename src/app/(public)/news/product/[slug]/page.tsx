import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductNewsBySlug } from '@/lib/product-news';
import '@/components/product-news/product-news.css';
import { ShareBar } from '@/components/share-bar';

export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getProductNewsBySlug(slug, 'public');
  if (!item) notFound();

  return {
    title: `${item.title} | Croloft`,
    description: item.summary,
    openGraph: {
      title: item.title,
      description: item.summary,
      type: 'article',
      ...(item.cover_image_url ? { images: [item.cover_image_url] } : {}),
    },
    twitter: {
      card: item.cover_image_url ? 'summary_large_image' : 'summary',
      title: item.title,
      description: item.summary,
      ...(item.cover_image_url ? { images: [item.cover_image_url] } : {}),
    },
  };
}

export default async function PublicProductNewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getProductNewsBySlug(slug, 'public');
  if (!item) notFound();

  return (
    <main className="clx-pn-wrap">
      <Link href="/news/product" className="clx-pn-back">
        ← Back to Product News
      </Link>
      <header className="clx-pn-header">
        <div>
          <div className="clx-pn-meta">
            <span className="clx-pn-tag">{item.category}</span>
            {item.version_tag && <span>{item.version_tag}</span>}
          </div>
          <h1 className="clx-pn-title">{item.title}</h1>
          <p className="clx-pn-subtitle">{item.summary}</p>
        </div>
      </header>
      <ShareBar title={item.title} summary={item.summary} />
      <article className="clx-pn-article">{item.body}</article>
    </main>
  );
}