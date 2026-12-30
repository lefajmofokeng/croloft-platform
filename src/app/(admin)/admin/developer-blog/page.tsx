import Link from 'next/link';
import { Pagination } from '@/components/pagination/pagination';
import {
  DEVELOPER_BLOG_CATEGORIES,
  getAllDeveloperBlogAdminPaginated,
} from '@/lib/developer-blog';
import { parsePageParam } from '@/lib/pagination';
import { deleteDeveloperBlogAction } from './actions';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 20;

interface Props {
  searchParams: Promise<{
    q?: string;
    category?: string;
    status?: string;
    page?: string;
  }>;
}

export default async function AdminDeveloperBlogPage({ searchParams }: Props) {
  const {
    q = '',
    category = 'all',
    status = 'all',
    page,
  } = await searchParams;
  const currentPage = parsePageParam(page);
  const normalizedStatus =
    status === 'published' || status === 'draft' ? status : 'all';

  const { items, totalCount } = await getAllDeveloperBlogAdminPaginated({
    q,
    category,
    status: normalizedStatus,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const extraParams: Record<string, string | undefined> = {};
  if (q.trim()) extraParams.q = q.trim();
  if (category && category !== 'all') extraParams.category = category;
  if (normalizedStatus !== 'all') extraParams.status = normalizedStatus;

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

      <form className="clx-pn-controls" method="GET">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search title, writer, or summary..."
          className="clx-pn-input"
          aria-label="Search admin developer blog posts"
        />
        <select
          name="category"
          defaultValue={category}
          className="clx-pn-select"
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {DEVELOPER_BLOG_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          name="status"
          defaultValue={normalizedStatus}
          className="clx-pn-select"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <button type="submit" className="clx-pn-btn">
          Apply
        </button>
      </form>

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
                <td colSpan={6}>No developer blog posts match that filter.</td>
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

      <Pagination
        basePath="/admin/developer-blog"
        currentPage={currentPage}
        totalItems={totalCount}
        pageSize={PAGE_SIZE}
        extraParams={extraParams}
      />
    </main>
  );
}