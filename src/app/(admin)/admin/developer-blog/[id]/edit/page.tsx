import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDeveloperBlogByIdAdmin } from '@/lib/developer-blog';
import { updateDeveloperBlogAction } from '../../actions';
import { DeveloperBlogForm } from '../../developer-blog-form';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditDeveloperBlogPage({ params }: Props) {
  const { id } = await params;
  const item = await getDeveloperBlogByIdAdmin(id);
  if (!item) notFound();

  const updateAction = updateDeveloperBlogAction.bind(null, item.id);

  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/developer-blog" className="clx-pn-back">
        ← Back to Developer Blog
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Edit Developer Blog Post</h1>
        </div>
      </header>
      <DeveloperBlogForm
        initial={item}
        action={updateAction}
        submitLabel="Save Changes"
      />
    </main>
  );
}