import Link from 'next/link';
import { createCaseStudyAction } from '../actions';
import { CaseStudyForm } from '../case-study-form';
import '@/components/product-news/product-news.css';

export default function NewCaseStudyPage() {
  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/case-studies" className="clx-pn-back">
        ← Back to Case Studies
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">New Case Study</h1>
        </div>
      </header>
      <CaseStudyForm
        action={createCaseStudyAction}
        submitLabel="Create Case Study"
      />
    </main>
  );
}