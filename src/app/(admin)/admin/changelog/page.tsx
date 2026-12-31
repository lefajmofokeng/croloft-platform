import Link from 'next/link';
import { Pagination } from '@/components/pagination/pagination';
import {
  formatChangelogDate,
  getAllChangelogAdminPaginated,
} from '@/lib/changelog';
import { parsePageParam } from '@/lib/pagination';
import { deleteChangelogAction } from './actions';
import '@/app/(public)/changelog/changelog.css';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 20;

interface Props {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}

export default async function AdminChangelogPage({ searchParams }: Props) {
  const { q = '', status = 'all', page } = await searchParams;
  const currentPage = parsePageParam(page);
  const normalizedStatus =
    status === 'published' || status === 'draft' ? status : 'all';

  const { items, totalCount } = await getAllChangelogAdminPaginated({
    q,
    status: normalizedStatus,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const extraParams: Record<string, string | undefined> = {};
  if (q.trim()) extraParams.q = q.trim();
  if (normalizedStatus !== 'all') extraParams.status = normalizedStatus;

  return (
    <main className="clx-cl-wrap">
      <header className="clx-cl-header">
        <div>
          <p className="clx-cl-eyebrow">Admin CMS</p>
          <h1 className="clx-cl-title">Changelog</h1>
          <p className="clx-cl-subtitle">
            Manage release entries across the public website, client console, and developer console.
          </p>
        </div>
        <Link href="/admin/changelog/new" className="clx-cl-btn">
          + New Entry
        </Link>
      </header>

      <form className="clx-cl-controls" method="GET">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search version or title..."
          className="clx-cl-input"
          aria-label="Search admin changelog"
        />
        <select
          name="status"
          defaultValue={normalizedStatus}
          className="clx-cl-select"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <button type="submit" className="clx-cl-btn">
          Apply
        </button>
      </form>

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
            {items.length === 0 ? (
              <tr>
                <td colSpan={6}>No changelog entries match that filter.</td>
              </tr>
            ) : (
              items.map((entry) => (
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

      <Pagination
        basePath="/admin/changelog"
        currentPage={currentPage}
        totalItems={totalCount}
        pageSize={PAGE_SIZE}
        extraParams={extraParams}
      />
    </main>
  );
}