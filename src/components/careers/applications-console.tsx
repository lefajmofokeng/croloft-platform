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
  const [activeId, setActiveId] = useState<string | null>(
    highlightId ?? initialApps[0]?.id ?? null
  );
  const [noteDraft, setNoteDraft] = useState<string>(
    initialApps.find((a) => a.id === (highlightId ?? initialApps[0]?.id))
      ?.reviewer_notes ?? ''
  );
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

  const activeApp = useMemo(
    () => apps.find((a) => a.id === activeId) ?? null,
    [apps, activeId]
  );

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function openReview(app: EnrichedApplication) {
    setActiveId(app.id);
    setNoteDraft(app.reviewer_notes ?? '');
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

  async function downloadPrivateFile(path: string) {
    const res = await getSignedApplicationFileUrlAction(path);
    if (!res.ok || !res.url) {
      setFeedback(res.error ?? 'Could not generate download link.');
      return;
    }
    window.open(res.url, '_blank', 'noopener,noreferrer');
  }

  return (
    <main className="clx-car-page" style={{ padding: '32px 0 80px' }}>
      <div className="clx-car-container">
        <div
          className="no-print"
          style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}
        >
          <div>
            <Link href="/admin/careers" className="clx-car-btn clx-car-btn-secondary">
              ← Back to Careers
            </Link>
            <h1 style={{ margin: '14px 0 0' }}>Applications Console ({apps.length})</h1>
          </div>
          {feedback && (
            <div style={{ alignSelf: 'center', fontWeight: 600, color: '#0056b3' }}>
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
            className="clx-car-input"
            style={{ width: 280 }}
            placeholder="Search candidate, email, or role..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="clx-car-table-wrap no-print">
          <table className="clx-car-table">
            <thead>
              <tr>
                <th style={{ width: 38 }}>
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
                          ? Array.from(new Set([...selectedIds, ...filtered.map((a) => a.id)]))
                          : selectedIds.filter((id) => !filtered.some((a) => a.id === id))
                      )
                    }
                  />
                </th>
                <th>Candidate</th>
                <th>Role</th>
                <th>Stage</th>
                <th>Move Stage</th>
                <th>Review</th>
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
                        ? { background: 'rgba(0, 145, 255, 0.08)' }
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
                      <strong>{app.applicant_name}</strong>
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
                          {dupCount}x applicant
                        </span>
                      )}
                      <div style={{ fontSize: 12, color: '#556075' }}>
                        {app.applicant_email}
                      </div>
                    </td>
                    <td>
                      {app.job_title}
                      <div style={{ fontSize: 12, color: '#556075' }}>
                        {app.job_department} · {app.job_location}
                      </div>
                    </td>
                    <td>
                      <span className="clx-app-pill" data-status={app.status}>
                        {app.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="clx-car-select"
                        style={{ height: 36, minWidth: 132 }}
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
                    <td>
                      <button
                        type="button"
                        className="clx-car-btn clx-car-btn-secondary"
                        style={{ height: 34, padding: '0 12px' }}
                        onClick={() => openReview(app)}
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {selectedApps.length > 0 && (
          <section className="clx-app-selected-box clx-app-print-only">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div>
                <p className="clx-car-label" style={{ marginBottom: 2 }}>
                  Shortlist / Selected Group
                </p>
                <h2 style={{ margin: 0 }}>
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

            <div className="clx-car-table-wrap">
              <table className="clx-car-table">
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
                            <span style={{ color: '#556075' }}>
                              {Object.entries(app.answers)
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(' · ') || '—'}
                            </span>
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

        {activeApp && (
          <section className="clx-app-drawer no-print">
            <h2 style={{ marginTop: 0 }}>
              Review: {activeApp.applicant_name} — {activeApp.job_title}
            </h2>
            <p style={{ color: '#556075', marginTop: 4 }}>
              {activeApp.applicant_email}
              {activeApp.applicant_phone ? ` · ${activeApp.applicant_phone}` : ''}
            </p>

            <h3 className="clx-car-section-title">Submitted Responses</h3>
            <dl
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 12,
              }}
            >
              {Object.entries(activeApp.answers).map(([k, v]) => (
                <div key={k}>
                  <dt className="clx-car-label">{k}</dt>
                  <dd style={{ margin: 0 }}>{v || '—'}</dd>
                </div>
              ))}
            </dl>

            <h3 className="clx-car-section-title">Uploaded Documents (Private)</h3>
            {activeApp.uploaded_files.length === 0 ? (
              <p style={{ color: '#556075' }}>No files uploaded.</p>
            ) : (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {activeApp.uploaded_files.map((f) => (
                  <button
                    key={f.path}
                    type="button"
                    className="clx-car-btn clx-car-btn-secondary"
                    onClick={() => downloadPrivateFile(f.path)}
                  >
                    Download {f.label} ({f.name})
                  </button>
                ))}
              </div>
            )}

            <h3 className="clx-car-section-title">Internal Notes & Decision</h3>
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
                onClick={() => setStatus(activeApp.id, activeApp.status, noteDraft)}
              >
                Save Note
              </button>
              <button
                type="button"
                className="clx-car-btn clx-car-btn-secondary"
                onClick={() => setStatus(activeApp.id, 'interview', noteDraft)}
              >
                Schedule / Interview
              </button>
              <button
                type="button"
                className="clx-car-btn"
                style={{ background: '#166534', borderColor: '#166534' }}
                onClick={() => setStatus(activeApp.id, 'accepted', noteDraft)}
              >
                Accept
              </button>
              <button
                type="button"
                className="clx-car-btn clx-car-btn-danger"
                onClick={() => setStatus(activeApp.id, 'rejected', noteDraft)}
              >
                Reject
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}