'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
  type JobApplicationRecord,
} from '@/lib/careers-shared';
import {
  bulkUpdateApplicationStatusAction,
  getSignedApplicationFileUrlAction,
  updateApplicationWorkflowAction,
} from '@/app/(admin)/admin/careers/applications/actions';
import '@/app/(public)/careers/careers.css';
import '@/app/(admin)/admin/careers/applications/applications.css';

export type EnrichedApplication = JobApplicationRecord & {
  job_title: string;
  job_department: string;
  job_location: string;
  required_field_labels: string[];
};

interface Props {
  initialApps: EnrichedApplication[];
  highlightId?: string;
}

export function ApplicationsConsole({ initialApps, highlightId }: Props) {
  const [apps, setApps] = useState<EnrichedApplication[]>(initialApps);
  const [stageFilter, setStageFilter] = useState<'all' | ApplicationStatus>('all');
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    highlightId ? [highlightId] : []
  );

  // Slide-over drawer state
  const [drawerAppId, setDrawerAppId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [activeDoc, setActiveDoc] = useState<{
    name: string;
    label: string;
    url: string;
    isImage: boolean;
  } | null>(null);
  const [docLoading, setDocLoading] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const emailCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of apps) {
      const key = a.applicant_email.toLowerCase();
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [apps]);

  const stageCounts = useMemo(() => {
    const counts: Record<ApplicationStatus, number> = {
        new: 0,
        reviewing: 0,
        interview: 0,
        accepted: 0,
        rejected: 0,
        shortlisted: 0
    };
    for (const a of apps) counts[a.status] += 1;
    return counts;
  }, [apps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((a) => {
      const stageOk = stageFilter === 'all' || a.status === stageFilter;
      const qOk =
        !q ||
        a.applicant_name.toLowerCase().includes(q) ||
        a.applicant_email.toLowerCase().includes(q) ||
        a.job_title.toLowerCase().includes(q);
      return stageOk && qOk;
    });
  }, [apps, stageFilter, query]);

  const selectedApps = useMemo(
    () => apps.filter((a) => selectedIds.includes(a.id)),
    [apps, selectedIds]
  );

  const drawerApp = useMemo(
    () => apps.find((a) => a.id === drawerAppId) ?? null,
    [apps, drawerAppId]
  );

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function openDrawer(app: EnrichedApplication) {
    setDrawerAppId(app.id);
    setNoteDraft(app.reviewer_notes ?? '');
    setActiveDoc(null);
    if (app.uploaded_files.length > 0) {
      void previewFile(app.uploaded_files[0]);
    }
  }

  function closeDrawer() {
    setDrawerAppId(null);
    setActiveDoc(null);
  }

  async function previewFile(file: { label: string; name: string; path: string }) {
    setDocLoading(true);
    const res = await getSignedApplicationFileUrlAction(file.path);
    setDocLoading(false);
    if (!res.ok || !res.url) {
      setFeedback(res.error ?? 'Could not load document preview.');
      return;
    }
    const isImage = /\.(png|jpe?g|webp|gif)$/i.test(file.name);
    setActiveDoc({ name: file.name, label: file.label, url: res.url, isImage });
  }

  async function setStatus(appId: string, status: ApplicationStatus, note?: string) {
    setBusyId(appId);
    setFeedback(null);
    const res = await updateApplicationWorkflowAction({
      applicationId: appId,
      status,
      reviewerNotes: note,
    });
    setBusyId(null);
    if (!res.ok) {
      setFeedback(res.error ?? 'Failed to update status.');
      return;
    }
    setApps((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status,
              reviewer_notes: note !== undefined ? note : a.reviewer_notes,
              updated_at: new Date().toISOString(),
            }
          : a
      )
    );
    setFeedback(`Moved to ${status}.`);
  }

  async function handleBulkStatus(status: ApplicationStatus) {
    if (!selectedIds.length) return;
    setFeedback(null);
    const res = await bulkUpdateApplicationStatusAction({
      applicationIds: selectedIds,
      status,
    });
    if (!res.ok) {
      setFeedback(res.error ?? 'Bulk update failed.');
      return;
    }
    setApps((prev) =>
      prev.map((a) => (selectedIds.includes(a.id) ? { ...a, status } : a))
    );
    setFeedback(`Updated ${selectedIds.length} selected applications to ${status}.`);
  }

  function exportSelectedCsv() {
    if (!selectedApps.length) return;
    const headers = [
      'Candidate',
      'Email',
      'Phone',
      'Role',
      'Status',
      'Required Fields',
      'Notes',
    ];
    const rows = selectedApps.map((a) => {
      const reqSummary = a.required_field_labels
        .map((lbl) => `${lbl}: ${a.answers[lbl] ?? '—'}`)
        .join(' | ');
      return [
        a.applicant_name,
        a.applicant_email,
        a.applicant_phone ?? '',
        a.job_title,
        a.status,
        reqSummary,
        a.reviewer_notes,
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',');
    });
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'selected-applications.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="clx-app-shell">
      <div className="clx-app-container">
        <div className="clx-app-header no-print">
          <div>
            <Link href="/admin/careers" className="clx-car-btn clx-car-btn-secondary">
              ← Back to Careers
            </Link>
            <h1 className="clx-app-title">Applications</h1>
            <p className="clx-app-subtitle">
              {apps.length} total · {stageCounts.new} new · {stageCounts.interview}{' '}
              in interview
            </p>
          </div>
          {feedback && (
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0056b3' }}>
              {feedback}
            </div>
          )}
        </div>

        <div className="clx-app-toolbar no-print">
          <div className="clx-app-tabs" role="tablist">
            <button
              type="button"
              className="clx-app-tab"
              data-active={stageFilter === 'all'}
              onClick={() => setStageFilter('all')}
            >
              All ({apps.length})
            </button>
            {APPLICATION_STATUSES.map((s) => (
              <button
                key={s.value}
                type="button"
                className="clx-app-tab"
                data-active={stageFilter === s.value}
                onClick={() => setStageFilter(s.value)}
              >
                {s.label} ({stageCounts[s.value]})
              </button>
            ))}
          </div>

          <input
            type="search"
            className="clx-app-search"
            placeholder="Search candidate, email, or role..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="clx-app-card no-print">
          <div className="clx-app-table-wrap">
            <table className="clx-app-table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}>
                    <input
                      type="checkbox"
                      aria-label="Select all filtered"
                      checked={
                        filtered.length > 0 &&
                        filtered.every((a) => selectedIds.includes(a.id))
                      }
                      onChange={(e) =>
                        setSelectedIds(
                          e.target.checked
                            ? Array.from(
                                new Set([...selectedIds, ...filtered.map((a) => a.id)])
                              )
                            : selectedIds.filter((id) => !filtered.some((a) => a.id === id))
                        )
                      }
                    />
                  </th>
                  <th>Candidate</th>
                  <th>Role</th>
                  <th>Docs</th>
                  <th>Stage</th>
                  <th>Move Stage</th>
                  <th style={{ textAlign: 'right' }}>Review</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app) => {
                  const dupCount = emailCounts.get(app.applicant_email.toLowerCase()) ?? 1;
                  return (
                    <tr
                      key={app.id}
                      style={
                        app.id === highlightId
                          ? { background: 'rgba(0, 145, 255, 0.06)' }
                          : undefined
                      }
                    >
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(app.id)}
                          onChange={() => toggleSelect(app.id)}
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#010119' }}>
                          {app.applicant_name}
                          {dupCount > 1 && (
                            <span
                              style={{
                                marginLeft: 8,
                                fontSize: 11,
                                padding: '2px 6px',
                                borderRadius: 4,
                                background: '#fef3c7',
                                color: '#92400e',
                              }}
                            >
                              {dupCount}x
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                          {app.applicant_email}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{app.job_title}</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                          {app.job_department}
                        </div>
                      </td>
                      <td>
                        {app.uploaded_files.length === 0 ? (
                          <span style={{ color: '#94a3b8' }}>—</span>
                        ) : (
                          <button
                            type="button"
                            className="clx-app-doc-chip"
                            onClick={() => openDrawer(app)}
                          >
                            {app.uploaded_files.length} file
                            {app.uploaded_files.length > 1 ? 's' : ''}
                          </button>
                        )}
                      </td>
                      <td>
                        <span className="clx-app-pill" data-status={app.status}>
                          {app.status}
                        </span>
                      </td>
                      <td>
                        <select
                          className="clx-car-select"
                          style={{ height: 34, minWidth: 126, fontSize: 13 }}
                          disabled={busyId === app.id}
                          value={app.status}
                          onChange={(e) =>
                            setStatus(app.id, e.target.value as ApplicationStatus)
                          }
                        >
                          {APPLICATION_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="clx-car-btn clx-car-btn-secondary"
                          style={{ height: 32, padding: '0 12px', fontSize: 13 }}
                          onClick={() => openDrawer(app)}
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
                      No applications match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Group / Print PDF Table */}
        {selectedApps.length > 0 && (
          <section className="clx-app-selected-box clx-app-print-only">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 14,
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#0091ff' }}>
                  Shortlist
                </div>
                <h2 style={{ margin: '2px 0 0', fontSize: 20 }}>
                  Selected Candidates ({selectedApps.length})
                </h2>
              </div>

              <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="clx-car-btn clx-car-btn-secondary"
                  onClick={() => handleBulkStatus('interview')}
                >
                  Move to Interview
                </button>
                <button
                  type="button"
                  className="clx-car-btn clx-car-btn-secondary"
                  onClick={() => handleBulkStatus('accepted')}
                >
                  Accept Selected
                </button>
                <button
                  type="button"
                  className="clx-car-btn clx-car-btn-secondary"
                  onClick={exportSelectedCsv}
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  className="clx-car-btn"
                  onClick={() => window.print()}
                >
                  Print / Save PDF
                </button>
              </div>
            </div>

            <div className="clx-app-table-wrap">
              <table className="clx-app-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Role</th>
                    <th>Stage</th>
                    <th>Required Fields</th>
                    <th>Files</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedApps.map((app) => {
                    const reqEntries = app.required_field_labels.map((lbl) => [
                      lbl,
                      app.answers[lbl] ?? '—',
                    ]);
                    return (
                      <tr key={app.id}>
                        <td>
                          <strong>{app.applicant_name}</strong>
                          <div style={{ fontSize: 12 }}>{app.applicant_email}</div>
                          {app.applicant_phone && (
                            <div style={{ fontSize: 12 }}>{app.applicant_phone}</div>
                          )}
                        </td>
                        <td>{app.job_title}</td>
                        <td>
                          <span className="clx-app-pill" data-status={app.status}>
                            {app.status}
                          </span>
                        </td>
                        <td>
                          {reqEntries.length === 0 ? (
                            <span style={{ color: '#64748b' }}>—</span>
                          ) : (
                            <ul style={{ margin: 0, paddingLeft: 16 }}>
                              {reqEntries.map(([label, value]) => (
                                <li key={label}>
                                  <strong>{label}:</strong> {value}
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>
                        <td>
                          {app.uploaded_files.map((f) => f.name).join(', ') || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* Slide-Over Candidate & Inline Document Preview Drawer */}
      {drawerApp && (
        <div
          className="clx-app-backdrop no-print"
          onClick={closeDrawer}
          role="dialog"
          aria-modal="true"
        >
          <aside
            className="clx-app-drawer-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="clx-app-drawer-head">
              <div>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
                  {drawerApp.job_title}
                </div>
                <h2 style={{ margin: '2px 0 0', fontSize: 18 }}>
                  {drawerApp.applicant_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                style={{
                  border: '1px solid #334155',
                  background: '#0f172a',
                  color: '#ffffff',
                  borderRadius: 6,
                  padding: '6px 12px',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                Close ✕
              </button>
            </div>

            <div className="clx-app-drawer-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 13, color: '#475569' }}>
                  {drawerApp.applicant_email}
                  {drawerApp.applicant_phone ? ` · ${drawerApp.applicant_phone}` : ''}
                </div>
                <span className="clx-app-pill" data-status={drawerApp.status}>
                  {drawerApp.status}
                </span>
              </div>

              {/* Inline Document Viewer */}
              <h3 className="clx-car-section-title" style={{ marginTop: 22 }}>
                Documents
              </h3>
              {drawerApp.uploaded_files.length === 0 ? (
                <p style={{ fontSize: 13, color: '#64748b' }}>No documents uploaded.</p>
              ) : (
                <>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {drawerApp.uploaded_files.map((f) => (
                      <button
                        key={f.path}
                        type="button"
                        className="clx-app-doc-chip"
                        data-active={activeDoc?.name === f.name}
                        onClick={() => previewFile(f)}
                      >
                        {f.label}: {f.name}
                      </button>
                    ))}
                  </div>

                  {docLoading && (
                    <p style={{ fontSize: 13, color: '#64748b', marginTop: 10 }}>
                      Loading document preview...
                    </p>
                  )}

                  {activeDoc && !docLoading && (
                    <div className="clx-app-doc-viewer">
                      {activeDoc.isImage ? (
                        <img
                          src={activeDoc.url}
                          alt={activeDoc.name}
                          className="clx-app-doc-img"
                        />
                      ) : (
                        <iframe
                          src={activeDoc.url}
                          title={activeDoc.name}
                          className="clx-app-doc-frame"
                        />
                      )}
                      <div
                        style={{
                          padding: '8px 12px',
                          background: '#f8fafc',
                          borderTop: '1px solid #e2e8f0',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: 12,
                        }}
                      >
                        <span style={{ color: '#475569' }}>{activeDoc.name}</span>
                        <a
                          href={activeDoc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#0056b3', fontWeight: 600 }}
                        >
                          Open / Download ↗
                        </a>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Answers Grid */}
              <h3 className="clx-car-section-title" style={{ marginTop: 24 }}>
                Submitted Responses
              </h3>
              <dl className="clx-app-kv-grid">
                {Object.entries(drawerApp.answers).map(([k, v]) => (
                  <div key={k} className="clx-app-kv">
                    <dt>{k}</dt>
                    <dd>{v || '—'}</dd>
                  </div>
                ))}
              </dl>

              {/* Internal Notes & Stage Decision */}
              <h3 className="clx-car-section-title" style={{ marginTop: 24 }}>
                Internal Notes & Decision
              </h3>
              <textarea
                rows={3}
                className="clx-car-textarea"
                placeholder="Interview feedback, rubric score, or decision note..."
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button
                  type="button"
                  className="clx-car-btn"
                  onClick={() => setStatus(drawerApp.id, drawerApp.status, noteDraft)}
                >
                  Save Note
                </button>
                <button
                  type="button"
                  className="clx-car-btn clx-car-btn-secondary"
                  onClick={() => setStatus(drawerApp.id, 'interview', noteDraft)}
                >
                  Interview
                </button>
                <button
                  type="button"
                  className="clx-car-btn"
                  style={{ background: '#166534', borderColor: '#166534' }}
                  onClick={() => setStatus(drawerApp.id, 'accepted', noteDraft)}
                >
                  Accept
                </button>
                <button
                  type="button"
                  className="clx-car-btn clx-car-btn-danger"
                  onClick={() => setStatus(drawerApp.id, 'rejected', noteDraft)}
                >
                  Reject
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}