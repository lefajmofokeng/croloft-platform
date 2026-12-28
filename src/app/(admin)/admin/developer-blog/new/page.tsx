import Link from 'next/link';
import { createDeveloperBlogAction } from '../actions';
import { DeveloperBlogForm } from '../developer-blog-form';
import '@/components/product-news/product-news.css';

export default function NewDeveloperBlogPage() {
  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/developer-blog" className="clx-pn-back">
        ← Back to Developer Blog
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">New Developer Blog Post</h1>
        </div>
      </header>
      <DeveloperBlogForm
        action={createDeveloperBlogAction}
        submitLabel="Create Post"
      />
    </main>
  );
}