import Link from 'next/link';
import { getAllGlossaryTermsAdmin } from '@/lib/glossary';
import { deleteGlossaryTermAction } from './actions';
import '@/app/(public)/glossary/glossary.css';

export const dynamic = 'force-dynamic';

export default async function AdminGlossaryPage() {
  const terms = await getAllGlossaryTermsAdmin();

  return (
    <main className="clx-gl-wrap">
      <header className="clx-gl-header">
        <div>
          <p className="clx-gl-eyebrow">Admin CMS</p>
          <h1 className="clx-gl-title">Glossary Terms</h1>
          <p className="clx-gl-subtitle">
            Manage definitions across the public website and client console.
          </p>
        </div>
        <Link href="/admin/glossary/new" className="clx-gl-btn">
          + New Term
        </Link>
      </header>

      <div className="clx-gl-table-wrap">
        <table className="clx-gl-table">
          <thead>
            <tr>
              <th>Letter</th>
              <th>Term</th>
              <th>Category</th>
              <th>Audience</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {terms.length === 0 ? (
              <tr>
                <td colSpan={6}>No glossary terms yet.</td>
              </tr>
            ) : (
              terms.map((item) => (
                <tr key={item.id}>
                  <td>{item.letter}</td>
                  <td>{item.term}</td>
                  <td>{item.category}</td>
                  <td>{item.audience}</td>
                  <td>{item.is_published ? 'Published' : 'Draft'}</td>
                  <td>
                    <div className="clx-gl-actions">
                      <Link
                        href={`/admin/glossary/${item.id}/edit`}
                        className="clx-gl-btn clx-gl-btn-secondary"
                      >
                        Edit
                      </Link>
                      <form action={deleteGlossaryTermAction.bind(null, item.id)}>
                        <button type="submit" className="clx-gl-btn clx-gl-btn-danger">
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