import Link from 'next/link';
import { createResearchPaperAction } from '../actions';
import { ResearchForm } from '../research-form';
import '@/components/product-news/product-news.css';

export default function NewResearchPaperPage() {
  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/research" className="clx-pn-back">
        ← Back to Research Papers
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">New Research Paper</h1>
        </div>
      </header>
      <ResearchForm
        action={createResearchPaperAction}
        submitLabel="Publish Paper"
      />
    </main>
  );
}