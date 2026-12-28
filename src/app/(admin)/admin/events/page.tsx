import Link from 'next/link';
import {
  formatEventDateRange,
  formatEventStatusLabel,
  getAllEventsAdmin,
  getEventStatus,
} from '@/lib/events';
import { deleteEventAction } from './actions';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

export default async function AdminEventsPage() {
  const items = await getAllEventsAdmin();

  return (
    <main className="clx-pn-wrap">
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Events</h1>
          <p className="clx-pn-subtitle">
            Manage product launches, promotions, and events. Status updates automatically from start and end dates.
          </p>
        </div>
        <Link href="/admin/events/new" className="clx-pn-btn">
          + New Event
        </Link>
      </header>

      <div className="clx-pn-table-wrap">
        <table className="clx-pn-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Dates</th>
              <th>Status (Auto)</th>
              <th>Audience</th>
              <th>Published</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={7}>No events yet.</td>
              </tr>
            ) : (
              items.map((item) => {
                const status = getEventStatus(item.start_date, item.end_date);
                return (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{item.category}</td>
                    <td>{formatEventDateRange(item.start_date, item.end_date)}</td>
                    <td>{formatEventStatusLabel(status)}</td>
                    <td>{item.audience}</td>
                    <td>{item.is_published ? 'Published' : 'Draft'}</td>
                    <td>
                      <div className="clx-pn-actions">
                        <Link
                          href={`/admin/events/${item.id}/edit`}
                          className="clx-pn-btn clx-pn-btn-secondary"
                        >
                          Edit
                        </Link>
                        <form action={deleteEventAction.bind(null, item.id)}>
                          <button type="submit" className="clx-pn-btn clx-pn-btn-danger">
                            Delete
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}