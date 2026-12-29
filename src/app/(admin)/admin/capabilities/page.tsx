import Link from 'next/link';
import { getAllCapabilitiesAdmin } from '@/lib/capabilities';
import { deleteCapabilityAction } from './actions';
import '@/app/(public)/careers/careers.css';
import '@/app/(admin)/admin/careers/applications/applications.css';

export const dynamic = 'force-dynamic';

export default async function AdminCapabilitiesPage() {
  const items = await getAllCapabilitiesAdmin();

  return (
    <main className="clx-app-shell">
      <div className="clx-app-container">
        <div className="clx-app-header">
          <div>
            <p className="clx-cap-eyebrow" style={{ margin: 0 }}>
              Admin CMS
            </p>
            <h1 className="clx-app-title">Capabilities ({items.length})</h1>
          </div>
          <Link href="/admin/capabilities/new" className="clx-car-btn">
            + New Capability
          </Link>
        </div>

        <div className="clx-app-card">
          <div className="clx-app-table-wrap">
            <table className="clx-app-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Audience</th>
                  <th>Sections</th>
                  <th>FAQs</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#010119' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        {item.short_description}
                      </div>
                    </td>
                    <td>{item.audience}</td>
                    <td>{item.sections.length}</td>
                    <td>{item.faqs.length}</td>
                    <td>
                      <span
                        className="clx-app-pill"
                        data-status={item.is_published ? 'accepted' : 'new'}
                      >
                        {item.is_published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <Link
                        href={`/admin/capabilities/${item.id}/edit`}
                        className="clx-car-btn clx-car-btn-secondary"
                        style={{ height: 32, padding: '0 12px', fontSize: 13 }}
                      >
                        Edit
                      </Link>
                      <form
                        action={deleteCapabilityAction.bind(null, item.id)}
                        style={{ display: 'inline-block', marginLeft: 8 }}
                      >
                        <button
                          type="submit"
                          className="clx-car-btn clx-car-btn-danger"
                          style={{ height: 32, padding: '0 12px', fontSize: 13 }}
                        >
                          Delete
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      style={{ textAlign: 'center', padding: 36, color: '#64748b' }}
                    >
                      No capabilities created yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}