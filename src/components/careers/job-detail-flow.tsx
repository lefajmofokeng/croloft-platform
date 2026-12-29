'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShareBar } from '@/components/share-bar';
import { JobApplicationForm } from '@/components/careers/job-application-form';
import {
  isApplicationWindowOpen,
  type CareerJob,
} from '@/lib/careers-shared';
import '@/app/(public)/careers/careers.css';
import '@/app/(admin)/admin/careers/applications/applications.css';

interface Props {
  job: CareerJob;
  submitAction: (formData: FormData) => Promise<{ ok: boolean; error?: string }>;
}

export function JobDetailFlow({ job, submitAction }: Props) {
  const [step, setStep] = useState<'details' | 'form'>('details');
  const canApply = isApplicationWindowOpen(job.apply_from, job.apply_until);

  return (
    <div
      className="clx-car-page"
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}
    >
      <header className="clx-car-job-header">
        {step === 'details' ? (
          <Link href="/careers#jobs" className="clx-car-back-icon">
            ← Back to Careers
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setStep('details')}
            className="clx-car-back-icon"
          >
            ← Back to Job Details
          </button>
        )}
        <img
          src="/thumbnails/top-2.png"
          alt="Croloft"
          className="clx-car-brand-mark"
        />
      </header>

      <section className="clx-car-hero-band">
        <div className="clx-car-container" style={{ maxWidth: 820 }}>
          <p className="clx-car-label">{job.department}</p>
          <h1 className="clx-car-job-title" style={{ fontSize: 36 }}>
            {step === 'form' ? `Apply for ${job.title}` : job.title}
          </h1>
          <p className="clx-car-job-meta">
            {job.location} · {job.employment_type}
          </p>
          {(job.apply_from || job.apply_until) && (
            <p
              style={{
                margin: '8px 0 0',
                fontSize: 13,
                color: 'var(--car-muted)',
              }}
            >
              Applications: {job.apply_from ?? 'Open'} →{' '}
              {job.apply_until ?? 'No deadline'}
            </p>
          )}
        </div>
      </section>

      <main
        className="clx-car-container"
        style={{ maxWidth: 820, flex: 1, width: '100%' }}
      >
        {step === 'details' ? (
          <div className="clx-car-detail-card">
            <p style={{ fontSize: 17, marginTop: 0 }}>{job.summary}</p>
            <ShareBar
              title={`${job.title} — Croloft Careers`}
              summary={job.summary}
            />

            <h2 className="clx-car-section-title">About the Role</h2>
            <p style={{ whiteSpace: 'pre-line' }}>{job.about_role}</p>

            {job.requirements.length > 0 && (
              <>
                <h2 className="clx-car-section-title">Requirements</h2>
                <ul>
                  {job.requirements.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            )}

            {job.detail_sections.map((sec) => (
              <div key={sec.id}>
                <h2 className="clx-car-section-title">{sec.heading}</h2>
                <ul>
                  {sec.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}

            {canApply ? (
              <div style={{ marginTop: 36 }}>
                <button
                  type="button"
                  onClick={() => {
                    setStep('form');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="clx-car-btn"
                >
                  Apply for this Job
                </button>
              </div>
            ) : (
              <div className="clx-car-closed-banner">
                Applications for this role are closed.
              </div>
            )}
          </div>
        ) : canApply ? (
          <JobApplicationForm
            jobId={job.id}
            jobTitle={job.title}
            fields={job.application_fields}
            submitAction={submitAction}
          />
        ) : (
          <div className="clx-car-closed-banner">
            The application window for this role has ended.
          </div>
        )}
      </main>

      <footer className="clx-car-job-footer">
        <div className="clx-car-job-footer-inner">
          <div style={{ fontSize: 14, color: '#475569' }}>
            Already applied for a role with us? Check your application status.
          </div>
          <Link
            href="/careers/track"
            className="clx-car-btn clx-car-btn-secondary"
          >
            Track Application Status
          </Link>
        </div>
      </footer>
    </div>
  );
}