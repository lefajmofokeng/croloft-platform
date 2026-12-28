import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShareBar } from '@/components/share-bar';
import { getGlossaryTermBySlug } from '@/lib/glossary';
import '@/app/(public)/glossary/glossary.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ConsoleGlossaryDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getGlossaryTermBySlug(slug, 'console');
  if (!item) notFound();

  return (
    <main className="clx-gl-wrap">
      <Link href="/console/glossary" className="clx-gl-back">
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
        sharePath={
          item.audience !== 'console' ? `/glossary/${item.slug}` : undefined
        }
      />

      <article className="clx-gl-detail-body">{item.full_definition}</article>
    </main>
  );
}