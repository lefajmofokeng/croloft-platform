import Link from 'next/link';
import { getAllCaseStudiesAdmin } from '@/lib/case-studies';
import { deleteCaseStudyAction } from './actions';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

export default async function AdminCaseStudiesPage() {
  const items = await getAllCaseStudiesAdmin();

  return (
    <main className="clx-pn-wrap">
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Case Studies</h1>
          <p className="clx-pn-subtitle">
            Manage client and individual case studies across the public site and client console.
          </p>
        </div>
        <Link href="/admin/case-studies/new" className="clx-pn-btn">
          + New Case Study
        </Link>
      </header>

      <div className="clx-pn-table-wrap">
        <table className="clx-pn-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Client / Entity</th>
              <th>Industry</th>
              <th>Audience</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6}>No case studies yet.</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{item.client_name}</td>
                  <td>{item.industry}</td>
                  <td>{item.audience}</td>
                  <td>{item.is_published ? 'Published' : 'Draft'}</td>
                  <td>
                    <div className="clx-pn-actions">
                      <Link
                        href={`/admin/case-studies/${item.id}/edit`}
                        className="clx-pn-btn clx-pn-btn-secondary"
                      >
                        Edit
                      </Link>
                      <form action={deleteCaseStudyAction.bind(null, item.id)}>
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