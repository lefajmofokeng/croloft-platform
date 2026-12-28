import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getResearchPaperByIdAdmin } from '@/lib/research-papers';
import { updateResearchPaperAction } from '../../actions';
import { ResearchForm } from '../../research-form';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditResearchPaperPage({ params }: Props) {
  const { id } = await params;
  const item = await getResearchPaperByIdAdmin(id);
  if (!item) notFound();

  const updateAction = updateResearchPaperAction.bind(null, item.id);

  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/research" className="clx-pn-back">
        ← Back to Research Papers
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Edit Research Paper</h1>
        </div>
      </header>
      <ResearchForm
        initial={item}
        action={updateAction}
        submitLabel="Save Changes"
      />
    </main>
  );
}