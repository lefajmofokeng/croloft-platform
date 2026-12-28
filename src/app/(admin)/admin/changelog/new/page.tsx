import Link from 'next/link';
import { createChangelogAction } from '../actions';
import { ChangelogForm } from '../changelog-form';
import '@/app/(public)/changelog/changelog.css';

export default function NewChangelogPage() {
  return (
    <main className="clx-cl-wrap">
      <Link href="/admin/changelog" className="clx-cl-back">
        ← Back to Changelog
      </Link>
      <header className="clx-cl-header">
        <div>
          <p className="clx-cl-eyebrow">Admin CMS</p>
          <h1 className="clx-cl-title">New Changelog Entry</h1>
        </div>
      </header>
      <ChangelogForm
        action={createChangelogAction}
        submitLabel="Create Entry"
      />
    </main>
  );
}