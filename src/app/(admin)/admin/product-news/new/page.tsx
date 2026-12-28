import Link from 'next/link';
import { createProductNewsAction } from '../actions';
import { ProductNewsForm } from '../product-news-form';
import '@/components/product-news/product-news.css';

export default function NewProductNewsPage() {
  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/product-news" className="clx-pn-back">
        ← Back to Product News
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">New Product Update</h1>
        </div>
      </header>
      <ProductNewsForm
        action={createProductNewsAction}
        submitLabel="Create Update"
      />
    </main>
  );
}