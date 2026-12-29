import type { Metadata } from 'next';
import Link from 'next/link';
import { getApplicationsByEmail } from '@/lib/careers';
import '@/app/(public)/careers/careers.css';
import '@/app/(admin)/admin/careers/applications/applications.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Track Your Applications | Croloft Careers',
  description:
    'Look up the status of every Croloft job application submitted with your email.',
};

export default async function TrackApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email = '' } = await searchParams;
  const trimmed = email.trim();
  const records = trimmed ? await getApplicationsByEmail(trimmed) : [];

  return (
    <div className="clx-car-page" style={{ minHeight: '100vh', paddingBottom: 80 }}>
      <header className="clx-car-job-header">
        <Link href="/careers" className="clx-car-back-icon">
          ← Back to Careers
        </Link>
        <img
          src="/thumbnails/top-2.png"
          alt="Croloft"
          className="clx-car-brand-mark"
        />
      </header>

      <main className="clx-car-container" style={{ maxWidth: 820, paddingTop: 40 }}>
        <p className="clx-car-label">Candidate Portal</p>
        <h1 style={{ margin: '0 0 8px' }}>Track Your Applications</h1>
        <p style={{ color: 'var(--car-muted)', marginTop: 0 }}>
          Enter the email address you used when applying to view all your
          submissions and current review stages.
        </p>

        <form
          method="get"
          className="clx-car-form-card"
          style={{
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap',
            alignItems: 'flex-end',
          }}
        >
          <div style={{ flex: '1 1 280px' }}>
            <label htmlFor="track-email" className="clx-car-label">
              Email Address
            </label>
            <input
              id="track-email"
              name="email"
              type="email"
              required
              defaultValue={trimmed}
              placeholder="you@example.com"
              className="clx-car-input"
            />
          </div>
          <button type="submit" className="clx-car-btn">
            Look Up Applications
          </button>
        </form>

        {trimmed && (
          <section style={{ marginTop: 28 }}>
            <div className="clx-car-count">
              {records.length}{' '}
              {records.length === 1 ? 'application' : 'applications'} found for{' '}
              <strong>{trimmed}</strong>
            </div>

            {records.length === 0 ? (
              <div className="clx-car-closed-banner">
                No applications were found for that email address.
              </div>
            ) : (
              records.map((rec) => (
                <div
                  key={rec.id}
                  className="clx-car-detail-card"
                  style={{ marginTop: 16 }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <h2 className="clx-car-job-title">{rec.job_title}</h2>
                      <div className="clx-car-job-meta">
                        {rec.job_department} · {rec.job_location}
                      </div>
                    </div>
                    <span className="clx-app-pill" data-status={rec.status}>
                      {rec.status}
                    </span>
                  </div>

                  <p
                    style={{
                      fontSize: 13,
                      color: 'var(--car-muted)',
                      marginTop: 12,
                    }}
                  >
                    Submitted: {new Date(rec.created_at).toLocaleDateString()} ·
                    Last updated: {new Date(rec.updated_at).toLocaleDateString()}{' '}
                    · Files uploaded: {rec.uploaded_count}
                  </p>

                  {rec.status_history.length > 0 && (
                    <ul
                      style={{
                        margin: '10px 0 0',
                        paddingLeft: 18,
                        fontSize: 13,
                        color: '#334155',
                      }}
                    >
                      {rec.status_history.map((h, i) => (
                        <li key={`${h.at}-${i}`}>
                          Moved to <strong>{h.status}</strong> on{' '}
                          {new Date(h.at).toLocaleDateString()}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))
            )}
          </section>
        )}
      </main>
    </div>
  );
}