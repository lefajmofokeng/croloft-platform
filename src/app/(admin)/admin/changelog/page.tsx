import Link from 'next/link';
import {
  formatChangelogDate,
  getAllChangelogAdmin,
} from '@/lib/changelog';
import { deleteChangelogAction } from './actions';
import '@/app/(public)/changelog/changelog.css';

export const dynamic = 'force-dynamic';

export default async function AdminChangelogPage() {
  const entries = await getAllChangelogAdmin();

  return (
    <main className="clx-cl-wrap">
      <header className="clx-cl-header">
        <div>
          <p className="clx-cl-eyebrow">Admin CMS</p>
          <h1 className="clx-cl-title">Changelog</h1>
          <p className="clx-cl-subtitle">
            Manage release entries across the public website and client console.
          </p>
        </div>
        <Link href="/admin/changelog/new" className="clx-cl-btn">
          + New Entry
        </Link>
      </header>

      <div className="clx-cl-table-wrap">
        <table className="clx-cl-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Version</th>
              <th>Title</th>
              <th>Audience</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={6}>No changelog entries yet.</td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{formatChangelogDate(entry.release_date)}</td>
                  <td>{entry.version_tag}</td>
                  <td>{entry.title}</td>
                  <td>{entry.audience}</td>
                  <td>{entry.is_published ? 'Published' : 'Draft'}</td>
                  <td>
                    <div className="clx-cl-actions">
                      <Link
                        href={`/admin/changelog/${entry.id}/edit`}
                        className="clx-cl-btn clx-cl-btn-secondary"
                      >
                        Edit
                      </Link>
                      <form action={deleteChangelogAction.bind(null, entry.id)}>
                        <button type="submit" className="clx-cl-btn clx-cl-btn-danger">
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}