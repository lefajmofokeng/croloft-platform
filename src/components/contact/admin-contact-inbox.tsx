'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type {
  ContactInquiryRecord,
  ContactReportRecord,
} from '@/lib/contact-shared';
import {
  deleteInquiryAction,
  deleteReportAction,
  updateInquiryStatusAction,
  updateReportStatusAction,
} from '@/app/(admin)/admin/contact/actions';
import '@/app/(public)/careers/careers.css';
import '@/app/(admin)/admin/careers/applications/applications.css';

interface Props {
  initialInquiries: ContactInquiryRecord[];
  initialReports: ContactReportRecord[];
  inquiriesTotal: number;
  reportsTotal: number;
  page: number;
  pageSize: number;
  initialTab?: 'inquiries' | 'reports';
  highlightId?: string;
}

export function AdminContactInbox({
  initialInquiries,
  initialReports,
  inquiriesTotal,
  reportsTotal,
  page,
  pageSize,
  initialTab = 'inquiries',
  highlightId,
}: Props) {
  const router = useRouter();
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
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setInquiries(initialInquiries);
    setReports(initialReports);
    setTab(initialTab);
    setActiveInquiryId(
      initialTab === 'inquiries' && highlightId
        ? highlightId
        : initialInquiries[0]?.id ?? null
    );
  }, [initialInquiries, initialReports, initialTab, highlightId]);

  const activeInquiry = useMemo(
    () => inquiries.find((i) => i.id === activeInquiryId) ?? null,
    [inquiries, activeInquiryId]
  );

  const activeTotal = tab === 'inquiries' ? inquiriesTotal : reportsTotal;
  const totalPages = Math.max(1, Math.ceil(activeTotal / pageSize));
  const from = (page - 1) * pageSize;

  function navigate(nextTab: 'inquiries' | 'reports', nextPage: number) {
    const params = new URLSearchParams();
    params.set('tab', nextTab);
    params.set('page', String(nextPage));
    router.push(`/admin/contact?${params.toString()}`);
  }

  async function setInquiryStatus(
    id: string,
    status: ContactInquiryRecord['status']
  ) {
    setFeedback(null);
    setBusyId(id);
    const res = await updateInquiryStatusAction(id, status);
    setBusyId(null);
    if (!res.ok) {
      setFeedback(res.error ?? 'Could not update inquiry.');
      return;
    }
    setInquiries((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status } : row))
    );
    setFeedback(`Inquiry marked as ${status}.`);
  }

  async function handleDeleteInquiry(id: string) {
    setFeedback(null);
    setBusyId(id);
    const res = await deleteInquiryAction(id);
    setBusyId(null);
    if (!res.ok) {
      setFeedback(res.error ?? 'Could not delete inquiry.');
      return;
    }
    setInquiries((prev) => {
      const next = prev.filter((row) => row.id !== id);
      if (activeInquiryId === id) {
        setActiveInquiryId(next[0]?.id ?? null);
      }
      return next;
    });
    setFeedback('Inquiry deleted.');
    router.refresh();
  }

  async function setReportStatus(
    id: string,
    status: ContactReportRecord['status']
  ) {
    setFeedback(null);
    setBusyId(id);
    const res = await updateReportStatusAction(id, status);
    setBusyId(null);
    if (!res.ok) {
      setFeedback(res.error ?? 'Could not update report.');
      return;
    }
    setReports((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status } : row))
    );
    setFeedback(`Report marked as ${status}.`);
  }

  async function handleDeleteReport(id: string) {
    setFeedback(null);
    setBusyId(id);
    const res = await deleteReportAction(id);
    setBusyId(null);
    if (!res.ok) {
      setFeedback(res.error ?? 'Could not delete report.');
      return;
    }
    setReports((prev) => prev.filter((row) => row.id !== id));
    setFeedback('Report deleted.');
    router.refresh();
  }

  return (
    <main className="clx-app-shell">
      <div className="clx-app-container">
        <div className="clx-app-header">
          <div>
            <Link href="/admin" className="clx-car-btn clx-car-btn-secondary">
              ← Admin Dashboard
            </Link>
            <h1 className="clx-app-title">Contact &amp; Reports</h1>
            <p className="clx-app-subtitle">
              {inquiriesTotal} inquiries · {reportsTotal} form reports · Page{' '}
              {page} of {totalPages}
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
              onClick={() => navigate('inquiries', 1)}
            >
              Inquiries ({inquiriesTotal})
            </button>
            <button
              type="button"
              className="clx-app-tab"
              data-active={tab === 'reports'}
              onClick={() => navigate('reports', 1)}
            >
              Malicious Form Reports ({reportsTotal})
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
                            disabled={busyId === inq.id}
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
                          <button
                            type="button"
                            className="clx-car-btn clx-car-btn-danger"
                            style={{
                              height: 32,
                              marginLeft: 8,
                              padding: '0 12px',
                              fontSize: 12,
                            }}
                            disabled={busyId === inq.id}
                            onClick={() => handleDeleteInquiry(inq.id)}
                          >
                            Delete
                          </button>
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
                          No contact inquiries on this page.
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
                    Showing {from + 1}–
                    {Math.min(from + inquiries.length, inquiriesTotal)} of{' '}
                    {inquiriesTotal}
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {page > 1 && (
                      <button
                        type="button"
                        className="clx-car-btn clx-car-btn-secondary"
                        style={{ height: 32, padding: '0 14px', fontSize: 13 }}
                        onClick={() => navigate('inquiries', page - 1)}
                      >
                        ← Prev
                      </button>
                    )}
                    {page < totalPages && (
                      <button
                        type="button"
                        className="clx-car-btn clx-car-btn-secondary"
                        style={{ height: 32, padding: '0 14px', fontSize: 13 }}
                        onClick={() => navigate('inquiries', page + 1)}
                      >
                        Next →
                      </button>
                    )}
                  </div>
                </div>
              )}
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
                    <th style={{ textAlign: 'right' }}>Status &amp; Actions</th>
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
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <select
                          className="clx-car-select"
                          style={{ height: 32, fontSize: 12, minWidth: 118 }}
                          disabled={busyId === rep.id}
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
                        <button
                          type="button"
                          className="clx-car-btn clx-car-btn-danger"
                          style={{
                            height: 32,
                            marginLeft: 8,
                            padding: '0 12px',
                            fontSize: 12,
                          }}
                          disabled={busyId === rep.id}
                          onClick={() => handleDeleteReport(rep.id)}
                        >
                          Delete
                        </button>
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
                        No malicious form reports on this page.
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
                  Showing {from + 1}–
                  {Math.min(from + reports.length, reportsTotal)} of{' '}
                  {reportsTotal}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {page > 1 && (
                    <button
                      type="button"
                      className="clx-car-btn clx-car-btn-secondary"
                      style={{ height: 32, padding: '0 14px', fontSize: 13 }}
                      onClick={() => navigate('reports', page - 1)}
                    >
                      ← Prev
                    </button>
                  )}
                  {page < totalPages && (
                    <button
                      type="button"
                      className="clx-car-btn clx-car-btn-secondary"
                      style={{ height: 32, padding: '0 14px', fontSize: 13 }}
                      onClick={() => navigate('reports', page + 1)}
                    >
                      Next →
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}