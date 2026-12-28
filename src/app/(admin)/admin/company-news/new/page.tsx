import Link from 'next/link';
import { createCompanyNewsAction } from '../actions';
import { CompanyNewsForm } from '../company-news-form';
import '@/components/product-news/product-news.css';

export default function NewCompanyNewsPage() {
  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/company-news" className="clx-pn-back">
        ← Back to Company News
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">New Company Story</h1>
        </div>
      </header>
      <CompanyNewsForm
        action={createCompanyNewsAction}
        submitLabel="Create Story"
      />
    </main>
  );
}