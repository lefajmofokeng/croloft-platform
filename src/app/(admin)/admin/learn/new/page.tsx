import Link from 'next/link';
import { createLearnArticleAction } from '../actions';
import { LearnForm } from '../learn-form';
import '@/components/product-news/product-news.css';

export default function NewLearnArticlePage() {
  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/learn" className="clx-pn-back">
        ← Back to Learn Articles
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">New Article</h1>
        </div>
      </header>
      <LearnForm
        action={createLearnArticleAction}
        submitLabel="Create Article"
      />
    </main>
  );
}