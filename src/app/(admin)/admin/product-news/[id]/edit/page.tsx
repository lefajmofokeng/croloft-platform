import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductNewsByIdAdmin } from '@/lib/product-news';
import { updateProductNewsAction } from '../../actions';
import { ProductNewsForm } from '../../product-news-form';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditProductNewsPage({ params }: Props) {
  const { id } = await params;
  const item = await getProductNewsByIdAdmin(id);
  if (!item) notFound();

  const updateAction = updateProductNewsAction.bind(null, item.id);

  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/product-news" className="clx-pn-back">
        ← Back to Product News
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Edit Product Update</h1>
        </div>
      </header>
      <ProductNewsForm
        initial={item}
        action={updateAction}
        submitLabel="Save Changes"
      />
    </main>
  );
}