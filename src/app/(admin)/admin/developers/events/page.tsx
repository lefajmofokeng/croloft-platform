import Link from 'next/link';
import {
  deleteDeveloperEvent,
  toggleDeveloperEventPublished,
} from './actions';
import {
  formatDeveloperEventDateRange,
  formatDeveloperEventStatusLabel,
  getAllDeveloperEventsAdmin,
  getDeveloperEventStatus,
} from '@/lib/developer-events';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

export default async function AdminDeveloperEventsPage() {
  const events = await getAllDeveloperEventsAdmin();

  return (
    <main className="clx-pn-wrap">
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin Console</p>
          <h1 className="clx-pn-title">Developer Events</h1>
          <p className="clx-pn-subtitle">
            Manage hackathons, API briefings, workshops, and developer-only sessions.
          </p>
        </div>
        <Link href="/admin/developers/events/new" className="clx-pn-btn">
          + New Event
        </Link>
      </header>

      {events.length === 0 ? (
        <p className="clx-pn-subtitle">No developer events created yet.</p>
      ) : (
        <div style={{ overflowX: 'auto', marginTop: 20 }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              border: '1px solid #dde3ec',
            }}
          >
            <thead>
              <tr style={{ borderBottom: '1px solid #dde3ec', textAlign: 'left' }}>
                <th style={{ padding: 12 }}>Title</th>
                <th style={{ padding: 12 }}>Category</th>
                <th style={{ padding: 12 }}>Dates</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>State</th>
                <th style={{ padding: 12 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => {
                const status = getDeveloperEventStatus(
                  ev.start_date,
                  ev.end_date
                );
                const toggleAction = toggleDeveloperEventPublished.bind(
                  null,
                  ev.id,
                  !ev.is_published
                );
                const deleteAction = deleteDeveloperEvent.bind(null, ev.id);

                return (
                  <tr
                    key={ev.id}
                    style={{ borderBottom: '1px solid #dde3ec' }}
                  >
                    <td style={{ padding: 12 }}>
                      <div style={{ fontWeight: 600 }}>{ev.title}</div>
                      <div style={{ fontSize: 12, opacity: 0.7 }}>
                        /developers/events/{ev.slug}
                        {ev.is_featured ? ' • Featured' : ''}
                      </div>
                    </td>
                    <td style={{ padding: 12 }}>
                      <span className="clx-pn-tag">{ev.category}</span>
                    </td>
                    <td style={{ padding: 12 }}>
                      {formatDeveloperEventDateRange(
                        ev.start_date,
                        ev.end_date
                      )}
                    </td>
                    <td style={{ padding: 12 }}>
                      {formatDeveloperEventStatusLabel(status)}
                    </td>
                    <td style={{ padding: 12 }}>
                      {ev.is_published ? 'Published' : 'Draft'}
                    </td>
                    <td style={{ padding: 12 }}>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <Link
                          href={`/admin/developers/events/${ev.id}/edit`}
                          className="clx-pn-btn"
                        >
                          Edit
                        </Link>
                        <form action={toggleAction}>
                          <button type="submit" className="clx-pn-btn">
                            {ev.is_published ? 'Unpublish' : 'Publish'}
                          </button>
                        </form>
                        <form action={deleteAction}>
                          <button type="submit" className="clx-pn-btn">
                            Delete
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}