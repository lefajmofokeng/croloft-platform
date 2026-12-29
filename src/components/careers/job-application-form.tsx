'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CareerFormField } from '@/lib/careers-shared';
import '@/app/(public)/careers/careers.css';

interface Props {
  jobId: string;
  jobTitle: string;
  fields: CareerFormField[];
  submitAction: (formData: FormData) => Promise<{ ok: boolean; error?: string }>;
}

export function JobApplicationForm({
  jobId,
  jobTitle,
  fields,
  submitAction,
}: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string>('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set('job_id', jobId);

    const res = await submitAction(fd);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not submit application.');
      return;
    }

    setSubmittedName(String(fd.get('applicant_name') ?? 'Candidate'));
    setSubmittedEmail(String(fd.get('applicant_email') ?? '').trim());
    form.reset();
  }

  if (submittedName) {
    return (
      <div className="clx-car-form-card">
        <h3 style={{ marginTop: 0 }}>Application Received</h3>
        <p>
          Thank you, <strong>{submittedName}</strong>. Your application for{' '}
          <strong>{jobTitle}</strong> has been saved for manual review.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
          <Link
            href={
              submittedEmail
                ? `/careers/track?email=${encodeURIComponent(submittedEmail)}`
                : '/careers/track'
            }
            className="clx-car-btn"
          >
            Track Your Applications
          </Link>
          <Link href="/careers" className="clx-car-btn clx-car-btn-secondary">
            Back to Careers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="clx-car-form-card">
      <h3 style={{ marginTop: 0 }}>Apply for {jobTitle}</h3>

      <div className="clx-car-field">
        <label htmlFor="app-name" className="clx-car-label">
          Full Name *
        </label>
        <input
          id="app-name"
          name="applicant_name"
          required
          className="clx-car-input"
          placeholder="Your full name"
        />
      </div>

      <div className="clx-car-filters" style={{ marginTop: 0 }}>
        <div className="clx-car-field">
          <label htmlFor="app-email" className="clx-car-label">
            Email *
          </label>
          <input
            id="app-email"
            name="applicant_email"
            type="email"
            required
            className="clx-car-input"
            placeholder="you@example.com"
          />
        </div>

        <div className="clx-car-field">
          <label htmlFor="app-phone" className="clx-car-label">
            Phone Number
          </label>
          <input
            id="app-phone"
            name="applicant_phone"
            type="tel"
            className="clx-car-input"
            placeholder="+27 ..."
          />
        </div>
      </div>

      {fields.map((field) => {
        const name = `custom_${field.id}`;
        return (
          <div key={field.id} className="clx-car-field">
            <label htmlFor={name} className="clx-car-label">
              {field.label} {field.required ? '*' : ''}
            </label>

            {field.type === 'input' && (
              <input
                id={name}
                name={name}
                required={field.required}
                placeholder={field.placeholder ?? ''}
                className="clx-car-input"
              />
            )}

            {field.type === 'dropdown' && (
              <select
                id={name}
                name={name}
                required={field.required}
                defaultValue=""
                className="clx-car-select"
              >
                <option value="">Select an option</option>
                {(field.options ?? []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            )}

            {field.type === 'radio' && (
              <div className="clx-car-options">
                {(field.options ?? []).map((opt) => (
                  <label key={opt} className="clx-car-option-label">
                    <input
                      type="radio"
                      name={name}
                      value={opt}
                      required={field.required}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            )}

            {field.type === 'file' && (
              <input
                id={name}
                name={name}
                type="file"
                required={field.required}
                accept={field.accept ?? '.pdf,.doc,.docx,.png,.jpg,.jpeg'}
                className="clx-car-input"
              />
            )}
          </div>
        );
      })}

      {errorMsg && (
        <p style={{ color: 'var(--car-danger)', fontWeight: 600 }}>{errorMsg}</p>
      )}

      <button type="submit" disabled={submitting} className="clx-car-btn">
        {submitting ? 'Submitting...' : 'Submit Application'}
      </button>
    </form>
  );
}