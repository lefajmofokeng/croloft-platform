import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCompanyNewsByIdAdmin } from '@/lib/company-news';
import { updateCompanyNewsAction } from '../../actions';
import { CompanyNewsForm } from '../../company-news-form';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditCompanyNewsPage({ params }: Props) {
  const { id } = await params;
  const item = await getCompanyNewsByIdAdmin(id);
  if (!item) notFound();

  const updateAction = updateCompanyNewsAction.bind(null, item.id);

  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/company-news" className="clx-pn-back">
        ← Back to Company News
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Edit Company Story</h1>
        </div>
      </header>
      <CompanyNewsForm
        initial={item}
        action={updateAction}
        submitLabel="Save Changes"
      />
    </main>
  );
}