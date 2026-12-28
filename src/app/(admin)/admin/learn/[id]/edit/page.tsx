import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLearnArticleByIdAdmin } from '@/lib/learn-articles';
import { updateLearnArticleAction } from '../../actions';
import { LearnForm } from '../../learn-form';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditLearnArticlePage({ params }: Props) {
  const { id } = await params;
  const item = await getLearnArticleByIdAdmin(id);
  if (!item) notFound();

  const updateAction = updateLearnArticleAction.bind(null, item.id);

  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/learn" className="clx-pn-back">
        ← Back to Learn Articles
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Edit Article</h1>
        </div>
      </header>
      <LearnForm
        initial={item}
        action={updateAction}
        submitLabel="Save Changes"
      />
    </main>
  );
}