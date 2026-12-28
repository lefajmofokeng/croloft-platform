import Link from 'next/link';
import { getAllDeveloperBlogAdmin } from '@/lib/developer-blog';
import { deleteDeveloperBlogAction } from './actions';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

export default async function AdminDeveloperBlogPage() {
  const items = await getAllDeveloperBlogAdmin();

  return (
    <main className="clx-pn-wrap">
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Developer Blog</h1>
          <p className="clx-pn-subtitle">
            Manage posts for the public site and Developer Console (excluded from Client Console).
          </p>
        </div>
        <Link href="/admin/developer-blog/new" className="clx-pn-btn">
          + New Post
        </Link>
      </header>

      <div className="clx-pn-table-wrap">
        <table className="clx-pn-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Writer</th>
              <th>Category</th>
              <th>Audience</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6}>No developer blog posts yet.</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{item.author_name}</td>
                  <td>{item.category}</td>
                  <td>{item.audience}</td>
                  <td>{item.is_published ? 'Published' : 'Draft'}</td>
                  <td>
                    <div className="clx-pn-actions">
                      <Link
                        href={`/admin/developer-blog/${item.id}/edit`}
                        className="clx-pn-btn clx-pn-btn-secondary"
                      >
                        Edit
                      </Link>
                      <form action={deleteDeveloperBlogAction.bind(null, item.id)}>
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