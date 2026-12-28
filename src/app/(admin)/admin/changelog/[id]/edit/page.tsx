import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getChangelogByIdAdmin } from '@/lib/changelog';
import { updateChangelogAction } from '../../actions';
import { ChangelogForm } from '../../changelog-form';
import '@/app/(public)/changelog/changelog.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditChangelogPage({ params }: Props) {
  const { id } = await params;
  const entry = await getChangelogByIdAdmin(id);
  if (!entry) notFound();

  const updateAction = updateChangelogAction.bind(null, entry.id);

  return (
    <main className="clx-cl-wrap">
      <Link href="/admin/changelog" className="clx-cl-back">
        ← Back to Changelog
      </Link>
      <header className="clx-cl-header">
        <div>
          <p className="clx-cl-eyebrow">Admin CMS</p>
          <h1 className="clx-cl-title">Edit Changelog Entry</h1>
        </div>
      </header>
      <ChangelogForm
        initial={entry}
        action={updateAction}
        submitLabel="Save Changes"
      />
    </main>
  );
}