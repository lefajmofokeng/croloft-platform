import Link from 'next/link';
import { getAllResearchPapersAdmin } from '@/lib/research-papers';
import { deleteResearchPaperAction } from './actions';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

export default async function AdminResearchPage() {
  const items = await getAllResearchPapersAdmin();

  return (
    <main className="clx-pn-wrap">
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Research Papers</h1>
          <p className="clx-pn-subtitle">
            Manage publications across the public website and client console.
          </p>
        </div>
        <Link href="/admin/research/new" className="clx-pn-btn">
          + New Paper
        </Link>
      </header>

      <div className="clx-pn-table-wrap">
        <table className="clx-pn-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Category</th>
              <th>Year</th>
              <th>Audience</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={7}>No research papers yet.</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{item.author_name}</td>
                  <td>{item.category}</td>
                  <td>{item.publication_year ?? '—'}</td>
                  <td>{item.audience}</td>
                  <td>{item.is_published ? 'Published' : 'Draft'}</td>
                  <td>
                    <div className="clx-pn-actions">
                      <Link
                        href={`/admin/research/${item.id}/edit`}
                        className="clx-pn-btn clx-pn-btn-secondary"
                      >
                        Edit
                      </Link>
                      <form action={deleteResearchPaperAction.bind(null, item.id)}>
                        <button type="submit" className="clx-pn-btn clx-pn-btn-danger">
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