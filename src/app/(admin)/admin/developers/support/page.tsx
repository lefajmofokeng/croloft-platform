import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase/admin';
import type {
  DeveloperSupportStatus,
  DeveloperSupportTicket,
} from '@/lib/developer-support-shared';
import {
  deleteDeveloperSupportTicketAction,
  updateDeveloperSupportStatusAction,
} from './actions';
import '@/app/(public)/careers/careers.css';
import '@/app/(admin)/admin/careers/applications/applications.css';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 20;

export default async function AdminDeveloperSupportPage({
  searchParams,
}: {
  searchParams: Promise<{ highlight?: string; page?: string }>;
}) {
  const { highlight, page: rawPage } = await searchParams;
  const page = Math.max(1, Number.parseInt(rawPage ?? '1', 10) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const admin = createAdminClient();

  const { data, count } = await admin
    .from('developer_support_tickets')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const tickets = (data ?? []) as DeveloperSupportTicket[];
  const active = tickets.find((t) => t.id === highlight) ?? tickets[0] ?? null;

  return (
    <main className="clx-app-shell">
      <div className="clx-app-container">
        <div className="clx-app-header">
          <div>
            <Link href="/admin" className="clx-car-btn clx-car-btn-secondary">
              ← Admin Dashboard
            </Link>
            <h1 className="clx-app-title">Developer Support ({totalCount})</h1>
            <p className="clx-app-subtitle">
              Page {page} of {totalPages}
            </p>
          </div>
        </div>

        <div className="clx-app-card">
          <div className="clx-app-table-wrap">
            <table className="clx-app-table">
              <thead>
                <tr>
                  <th>Developer / App</th>
                  <th>Protocol</th>
                  <th>Route</th>
                  <th style={{ textAlign: 'right' }}>Status &amp; Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr
                    key={t.id}
                    style={
                      t.id === highlight
                        ? { background: 'rgba(0, 145, 255, 0.08)' }
                        : undefined
                    }
                  >
                    <td>
                      <Link
                        href={`/admin/developers/support?page=${page}&highlight=${t.id}`}
                        style={{
                          fontWeight: 600,
                          color: '#010119',
                          textDecoration: 'none',
                        }}
                      >
                        {t.developer_or_app_name}
                      </Link>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        {t.dev_email} · {t.client_id_or_hash}
                      </div>
                    </td>
                    <td>{t.protocol_environment}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>
                      {t.request_uri}
                    </td>
                    <td>
                      <div
                        style={{
                          display: 'flex',
                          gap: 8,
                          justifyContent: 'flex-end',
                          alignItems: 'center',
                        }}
                      >
                        <form
                          action={async (formData) => {
                            'use server';
                            const nextStatus = String(
                              formData.get('status') ?? 'open'
                            ) as DeveloperSupportStatus;
                            await updateDeveloperSupportStatusAction(t.id, nextStatus);
                          }}
                          style={{ display: 'flex', gap: 8 }}
                        >
                          <select
                            name="status"
                            defaultValue={t.status}
                            className="clx-car-select"
                            style={{ height: 32, fontSize: 12, minWidth: 124 }}
                          >
                            <option value="open">Open</option>
                            <option value="investigating">Investigating</option>
                            <option value="resolved">Resolved</option>
                          </select>
                          <button
                            type="submit"
                            className="clx-car-btn clx-car-btn-secondary"
                            style={{ height: 32, padding: '0 12px', fontSize: 12 }}
                          >
                            Save
                          </button>
                        </form>

                        <form
                          action={async () => {
                            'use server';
                            await deleteDeveloperSupportTicketAction(t.id);
                          }}
                        >
                          <button
                            type="submit"
                            className="clx-car-btn clx-car-btn-danger"
                            style={{ height: 32, padding: '0 12px', fontSize: 12 }}
                          >
                            Delete
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
                {tickets.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      style={{ textAlign: 'center', padding: 36, color: '#64748b' }}
                    >
                      No developer support payloads on this page.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px 20px',
                borderTop: '1px solid #e5e7eb',
              }}
            >
              <span style={{ fontSize: 13, color: '#64748b' }}>
                Showing {from + 1}–{Math.min(to + 1, totalCount)} of {totalCount}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                {page > 1 && (
                  <Link
                    href={`/admin/developers/support?page=${page - 1}`}
                    className="clx-car-btn clx-car-btn-secondary"
                    style={{ height: 32, padding: '0 14px', fontSize: 13 }}
                  >
                    ← Prev
                  </Link>
                )}
                {page < totalPages && (
                  <Link
                    href={`/admin/developers/support?page=${page + 1}`}
                    className="clx-car-btn clx-car-btn-secondary"
                    style={{ height: 32, padding: '0 14px', fontSize: 13 }}
                  >
                    Next →
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        {active && (
          <section className="clx-app-selected-box">
            <h2 style={{ margin: 0, fontSize: 19 }}>
              {active.developer_or_app_name} — {active.request_uri}
            </h2>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              {active.dev_email} · Client ID: {active.client_id_or_hash} ·{' '}
              {active.protocol_environment}
            </div>
            <pre
              style={{
                marginTop: 14,
                padding: 16,
                borderRadius: 8,
                background: '#080d1b',
                color: '#f8fafc',
                overflowX: 'auto',
                fontSize: 12,
                lineHeight: 1.6,
              }}
            >
              {active.payload_context}
            </pre>
          </section>
        )}
      </div>
    </main>
  );
}