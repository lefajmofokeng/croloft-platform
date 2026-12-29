'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type {
  ContactInquiryRecord,
  ContactReportRecord,
} from '@/lib/contact-shared';
import {
  updateInquiryStatusAction,
  updateReportStatusAction,
} from '@/app/(admin)/admin/contact/actions';
import '@/app/(public)/careers/careers.css';
import '@/app/(admin)/admin/careers/applications/applications.css';

interface Props {
  initialInquiries: ContactInquiryRecord[];
  initialReports: ContactReportRecord[];
  initialTab?: 'inquiries' | 'reports';
  highlightId?: string;
}

export function AdminContactInbox({
  initialInquiries,
  initialReports,
  initialTab = 'inquiries',
  highlightId,
}: Props) {
  const [tab, setTab] = useState<'inquiries' | 'reports'>(initialTab);
  const [inquiries, setInquiries] =
    useState<ContactInquiryRecord[]>(initialInquiries);
  const [reports, setReports] = useState<ContactReportRecord[]>(initialReports);
  const [activeInquiryId, setActiveInquiryId] = useState<string | null>(
    initialTab === 'inquiries' && highlightId
      ? highlightId
      : initialInquiries[0]?.id ?? null
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeInquiry = useMemo(
    () => inquiries.find((i) => i.id === activeInquiryId) ?? null,
    [inquiries, activeInquiryId]
  );

  async function setInquiryStatus(
    id: string,
    status: ContactInquiryRecord['status']
  ) {
    setFeedback(null);
    const res = await updateInquiryStatusAction(id, status);
    if (!res.ok) {
      setFeedback(res.error ?? 'Could not update inquiry.');
      return;
    }
    setInquiries((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status } : row))
    );
    setFeedback(`Inquiry marked as ${status}.`);
  }

  async function setReportStatus(
    id: string,
    status: ContactReportRecord['status']
  ) {
    setFeedback(null);
    const res = await updateReportStatusAction(id, status);
    if (!res.ok) {
      setFeedback(res.error ?? 'Could not update report.');
      return;
    }
    setReports((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status } : row))
    );
    setFeedback(`Report marked as ${status}.`);
  }

  return (
    <main className="clx-app-shell">
      <div className="clx-app-container">
        <div className="clx-app-header">
          <div>
            <Link href="/admin" className="clx-car-btn clx-car-btn-secondary">
              ← Admin Dashboard
            </Link>
            <h1 className="clx-app-title">Contact & Reports</h1>
            <p className="clx-app-subtitle">
              {inquiries.length} inquiries · {reports.length} form reports
            </p>
          </div>
          {feedback && (
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0056b3' }}>
              {feedback}
            </div>
          )}
        </div>

        <div className="clx-app-toolbar">
          <div className="clx-app-tabs" role="tablist">
            <button
              type="button"
              className="clx-app-tab"
              data-active={tab === 'inquiries'}
              onClick={() => setTab('inquiries')}
            >
              Inquiries ({inquiries.length})
            </button>
            <button
              type="button"
              className="clx-app-tab"
              data-active={tab === 'reports'}
              onClick={() => setTab('reports')}
            >
              Malicious Form Reports ({reports.length})
            </button>
          </div>
        </div>

        {tab === 'inquiries' ? (
          <>
            <div className="clx-app-card">
              <div className="clx-app-table-wrap">
                <table className="clx-app-table">
                  <thead>
                    <tr>
                      <th>Sender</th>
                      <th>Context</th>
                      <th>Surface</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((inq) => (
                      <tr
                        key={inq.id}
                        style={
                          inq.id === highlightId
                            ? { background: 'rgba(0, 145, 255, 0.08)' }
                            : undefined
                        }
                      >
                        <td>
                          <div style={{ fontWeight: 600, color: '#010119' }}>
                            {inq.full_name}
                          </div>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            {inq.email} · {inq.location}
                          </div>
                        </td>
                        <td style={{ textTransform: 'capitalize' }}>
                          {inq.connection_type}
                          {inq.industry ? ` (${inq.industry})` : ''}
                        </td>
                        <td>{inq.surface}</td>
                        <td>
                          <span
                            className="clx-app-pill"
                            data-status={
                              inq.status === 'resolved'
                                ? 'accepted'
                                : inq.status === 'reviewing'
                                  ? 'reviewing'
                                  : 'new'
                            }
                          >
                            {inq.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className="clx-car-btn clx-car-btn-secondary"
                            style={{ height: 32, padding: '0 12px', fontSize: 13 }}
                            onClick={() => setActiveInquiryId(inq.id)}
                          >
                            Read
                          </button>
                          <select
                            className="clx-car-select"
                            style={{
                              height: 32,
                              marginLeft: 8,
                              fontSize: 12,
                              minWidth: 112,
                            }}
                            value={inq.status}
                            onChange={(e) =>
                              setInquiryStatus(
                                inq.id,
                                e.target.value as ContactInquiryRecord['status']
                              )
                            }
                          >
                            <option value="new">New</option>
                            <option value="reviewing">Reviewing</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {inquiries.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          style={{
                            textAlign: 'center',
                            padding: 36,
                            color: '#64748b',
                          }}
                        >
                          No contact inquiries yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {activeInquiry && (
              <section className="clx-app-selected-box">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <h2 style={{ margin: 0, fontSize: 20 }}>
                      {activeInquiry.full_name} — {activeInquiry.connection_type}
                    </h2>
                    <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                      {activeInquiry.email} · {activeInquiry.location} ·{' '}
                      {new Date(activeInquiry.created_at).toLocaleString()}
                    </div>
                  </div>
                  <span
                    className="clx-app-pill"
                    data-status={
                      activeInquiry.status === 'resolved'
                        ? 'accepted'
                        : activeInquiry.status === 'reviewing'
                          ? 'reviewing'
                          : 'new'
                    }
                  >
                    {activeInquiry.status}
                  </span>
                </div>

                <dl className="clx-app-kv-grid">
                  {activeInquiry.industry && (
                    <div className="clx-app-kv">
                      <dt>Industry</dt>
                      <dd>{activeInquiry.industry}</dd>
                    </div>
                  )}
                  {activeInquiry.business_phone && (
                    <div className="clx-app-kv">
                      <dt>Business Phone</dt>
                      <dd>{activeInquiry.business_phone}</dd>
                    </div>
                  )}
                  {activeInquiry.job_role && (
                    <div className="clx-app-kv">
                      <dt>Job Role</dt>
                      <dd>{activeInquiry.job_role}</dd>
                    </div>
                  )}
                  {activeInquiry.company_phone && (
                    <div className="clx-app-kv">
                      <dt>Company Phone</dt>
                      <dd>{activeInquiry.company_phone}</dd>
                    </div>
                  )}
                  {activeInquiry.previous_contact_person && (
                    <div className="clx-app-kv">
                      <dt>Referral</dt>
                      <dd>{activeInquiry.previous_contact_person}</dd>
                    </div>
                  )}
                </dl>

                <h3 className="clx-car-section-title">Inquiry Details</h3>
                <p style={{ whiteSpace: 'pre-line', margin: 0 }}>
                  {activeInquiry.inquiry_details}
                </p>

                {activeInquiry.project_context && (
                  <>
                    <h3 className="clx-car-section-title">Project Context</h3>
                    <p style={{ whiteSpace: 'pre-line', margin: 0 }}>
                      {activeInquiry.project_context}
                    </p>
                  </>
                )}
              </section>
            )}
          </>
        ) : (
          <div className="clx-app-card">
            <div className="clx-app-table-wrap">
              <table className="clx-app-table">
                <thead>
                  <tr>
                    <th>Reason</th>
                    <th>Details</th>
                    <th>Surface</th>
                    <th>Date</th>
                    <th style={{ textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((rep) => (
                    <tr
                      key={rep.id}
                      style={
                        rep.id === highlightId
                          ? { background: 'rgba(239, 68, 68, 0.08)' }
                          : undefined
                      }
                    >
                      <td style={{ fontWeight: 600, color: '#010119' }}>
                        {rep.reason}
                      </td>
                      <td style={{ maxWidth: 380 }}>{rep.details || '—'}</td>
                      <td>{rep.surface}</td>
                      <td style={{ fontSize: 12, color: '#64748b' }}>
                        {new Date(rep.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <select
                          className="clx-car-select"
                          style={{ height: 32, fontSize: 12, minWidth: 118 }}
                          value={rep.status}
                          onChange={(e) =>
                            setReportStatus(
                              rep.id,
                              e.target.value as ContactReportRecord['status']
                            )
                          }
                        >
                          <option value="open">Open</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="dismissed">Dismissed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {reports.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        style={{
                          textAlign: 'center',
                          padding: 36,
                          color: '#64748b',
                        }}
                      >
                        No malicious form reports yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}