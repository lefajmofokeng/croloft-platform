import Link from 'next/link';
import { getAllCompanyNewsAdmin } from '@/lib/company-news';
import { deleteCompanyNewsAction } from './actions';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

export default async function AdminCompanyNewsPage() {
  const items = await getAllCompanyNewsAdmin();

  return (
    <main className="clx-pn-wrap">
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Company News</h1>
          <p className="clx-pn-subtitle">
            Manage announcements across the public website and client console.
          </p>
        </div>
        <Link href="/admin/company-news/new" className="clx-pn-btn">
          + New Story
        </Link>
      </header>

      <div className="clx-pn-table-wrap">
        <table className="clx-pn-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Audience</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5}>No company news entries yet.</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{item.category}</td>
                  <td>{item.audience}</td>
                  <td>{item.is_published ? 'Published' : 'Draft'}</td>
                  <td>
                    <div className="clx-pn-actions">
                      <Link
                        href={`/admin/company-news/${item.id}/edit`}
                        className="clx-pn-btn clx-pn-btn-secondary"
                      >
                        Edit
                      </Link>
                      <form action={deleteCompanyNewsAction.bind(null, item.id)}>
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