import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShareBar } from '@/components/share-bar';
import { getGlossaryTermBySlug } from '@/lib/glossary';
import '@/app/(public)/glossary/glossary.css';

export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getGlossaryTermBySlug(slug, 'public');
  if (!item) return { title: 'Term Not Found | Glossary' };

  return {
    title: `${item.term} | Glossary`,
    description: item.short_definition,
    openGraph: {
      title: `${item.term} — Glossary`,
      description: item.short_definition,
      type: 'article',
    },
    twitter: {
      card: 'summary',
      title: `${item.term} — Glossary`,
      description: item.short_definition,
    },
  };
}

export default async function PublicGlossaryDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getGlossaryTermBySlug(slug, 'public');
  if (!item) notFound();

  return (
    <main className="clx-gl-wrap">
      <Link href="/glossary" className="clx-gl-back">
        ← Back to Glossary
      </Link>
      <header className="clx-gl-header">
        <div>
          <p className="clx-gl-eyebrow">
            {item.letter} • {item.category}
          </p>
          <h1 className="clx-gl-title">{item.term}</h1>
          <p className="clx-gl-subtitle">{item.short_definition}</p>
        </div>
      </header>

      <ShareBar
        title={`${item.term} — Glossary`}
        summary={item.short_definition}
      />

      <article className="clx-gl-detail-body">{item.full_definition}</article>
    </main>
  );
}