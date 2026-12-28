import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCaseStudyByIdAdmin } from '@/lib/case-studies';
import { updateCaseStudyAction } from '../../actions';
import { CaseStudyForm } from '../../case-study-form';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditCaseStudyPage({ params }: Props) {
  const { id } = await params;
  const item = await getCaseStudyByIdAdmin(id);
  if (!item) notFound();

  const updateAction = updateCaseStudyAction.bind(null, item.id);

  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/case-studies" className="clx-pn-back">
        ← Back to Case Studies
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Edit Case Study</h1>
        </div>
      </header>
      <CaseStudyForm
        initial={item}
        action={updateAction}
        submitLabel="Save Changes"
      />
    </main>
  );
}