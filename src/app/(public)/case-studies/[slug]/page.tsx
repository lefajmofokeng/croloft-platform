import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShareBar } from '@/components/share-bar';
import { RelatedCaseStudies } from '@/components/case-studies/related-case-studies';
import {
  getCaseStudyBySlug,
  getRelatedCaseStudies,
} from '@/lib/case-studies';
import '@/components/product-news/product-news.css';

export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getCaseStudyBySlug(slug, 'public');
  if (!item) return { title: 'Case Study Not Found | Croloft' };

  return {
    title: `${item.title} | Case Studies`,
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

export default async function PublicCaseStudyDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getCaseStudyBySlug(slug, 'public');
  if (!item) notFound();

  const relatedItems = await getRelatedCaseStudies({
    caseStudyId: item.id,
    category: item.category,
    industry: item.industry,
    surface: 'public',
    limit: 4,
  });

  return (
    <main className="clx-pn-wrap">
      <Link href="/case-studies" className="clx-pn-back">
        ← Back to Case Studies
      </Link>
      <header className="clx-pn-header">
        <div>
          <div className="clx-pn-meta">
            <span className="clx-pn-tag">{item.category}</span>
            <span>{item.client_name}</span>
            <span>• {item.industry}</span>
            {item.outcome_metric && <span>• {item.outcome_metric}</span>}
          </div>
          <h1 className="clx-pn-title">{item.title}</h1>
          <p className="clx-pn-subtitle">{item.summary}</p>
        </div>
      </header>

      <ShareBar title={item.title} summary={item.summary} />

      {item.cover_image_url && (
        <div
          className="clx-pn-media"
          style={{ marginTop: 20, borderRadius: 6, border: '1px solid #dde3ec' }}
        >
          <img src={item.cover_image_url} alt={item.title} />
        </div>
      )}

      <article className="clx-pn-article">{item.body}</article>

      <RelatedCaseStudies items={relatedItems} basePath="/case-studies" />
    </main>
  );
}