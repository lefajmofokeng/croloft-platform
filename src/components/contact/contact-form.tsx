'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CONNECTION_OPTIONS,
  INDUSTRY_OPTIONS,
  REPORT_REASONS,
  type ConnectionType,
  type ContactSurface,
} from '@/lib/contact-shared';
import {
  submitContactInquiryAction,
  submitContactReportAction,
} from '@/app/(public)/contact/actions';
import './contact-form.css';

interface Props {
  surface: ContactSurface;
  backHref: string;
  backLabel: string;
  headline?: string;
  intro?: string;
}

export function ContactForm({
  surface,
  backHref,
  backLabel,
  headline = 'Croloft Contact Form',
  intro = 'Thank you for your interest in Croloft. Please complete the form below to get in touch with our development and support teams.',
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [connectionType, setConnectionType] = useState<ConnectionType | ''>('');
  const [industry, setIndustry] = useState('');
  const [businessPhone, setBusinessPhone] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [inquiryDetails, setInquiryDetails] = useState('');
  const [projectContext, setProjectContext] = useState('');
  const [previousContact, setPreviousContact] = useState('');

  const [openDropdown, setOpenDropdown] = useState<'context' | 'industry' | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  // Report modal state
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportNotice, setReportNotice] = useState<string | null>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    if (!connectionType) {
      setErrorMsg('Please select what you are completing this form for.');
      return;
    }
    if (connectionType === 'business' && (!industry || !businessPhone.trim())) {
      setErrorMsg('Please select an industry and enter your telephone number.');
      return;
    }
    if (connectionType === 'work' && (!jobRole.trim() || !companyPhone.trim())) {
      setErrorMsg('Please enter your job role and company telephone number.');
      return;
    }

    setSubmitting(true);
    const res = await submitContactInquiryAction({
      surface,
      full_name: fullName,
      email,
      location,
      connection_type: connectionType,
      industry: connectionType === 'business' ? industry : undefined,
      business_phone: connectionType === 'business' ? businessPhone : undefined,
      job_role: connectionType === 'work' ? jobRole : undefined,
      company_phone: connectionType === 'work' ? companyPhone : undefined,
      inquiry_details: inquiryDetails,
      project_context: projectContext,
      previous_contact_person: previousContact,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not send message.');
      return;
    }

    setSubmittedEmail(email.trim());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleReportSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setReportSubmitting(true);
    setReportNotice(null);

    const res = await submitContactReportAction({
      surface,
      reason: reportReason,
      details: reportDetails,
    });

    setReportSubmitting(false);
    if (!res.ok) {
      setReportNotice(res.error ?? 'Could not submit report.');
      return;
    }

    setReportOpen(false);
    setReportDetails('');
    setReportReason(REPORT_REASONS[0]);
    setErrorMsg('Thank you. Your form report has been logged for review.');
  }

  const selectedConnectionLabel =
    CONNECTION_OPTIONS.find((o) => o.value === connectionType)?.label ??
    'Select an option';
  const selectedIndustryLabel =
    INDUSTRY_OPTIONS.find((o) => o.value === industry)?.label ??
    'Select Industry';

  return (
    <div ref={wrapRef} className="clx-cnt-wrapper">
      <Link href={backHref} className="clx-cnt-back">
        ← {backLabel}
      </Link>

      <div className="clx-cnt-card">
        <div className="clx-cnt-logo-row">
          <Link href={backHref}>
            <img
              src="/thumbnails/logo1.png"
              alt="Croloft"
              className="clx-cnt-logo-img"
            />
          </Link>
        </div>

        {submittedEmail ? (
          <div className="clx-cnt-success">
            <span className="clx-cnt-success-title">Message Sent!</span>
            <p style={{ margin: 0 }}>
              Your message has been delivered to Croloft. We will follow up at{' '}
              <strong>{submittedEmail}</strong>.
            </p>
            <div
              style={{
                display: 'flex',
                gap: 12,
                justifyContent: 'center',
                flexWrap: 'wrap',
                marginTop: 22,
              }}
            >
              <button
                type="button"
                className="clx-cnt-btn-secondary"
                onClick={() => {
                  setSubmittedEmail(null);
                  setFullName('');
                  setEmail('');
                  setLocation('');
                  setConnectionType('');
                  setIndustry('');
                  setBusinessPhone('');
                  setJobRole('');
                  setCompanyPhone('');
                  setInquiryDetails('');
                  setProjectContext('');
                  setPreviousContact('');
                }}
              >
                Send another message
              </button>
              <Link href={backHref} className="clx-cnt-btn-primary" style={{ textDecoration: 'none' }}>
                {backLabel}
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h1 className="clx-cnt-headline">{headline}</h1>
            <p className="clx-cnt-intro">{intro}</p>

            {errorMsg && <div className="clx-cnt-error">{errorMsg}</div>}

            <form onSubmit={handleSubmit}>
              <div className="clx-cnt-group">
                <label htmlFor="cnt-name" className="clx-cnt-label">
                  Full Name <span className="clx-cnt-required">*</span>
                </label>
                <input
                  id="cnt-name"
                  type="text"
                  required
                  className="clx-cnt-input"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="clx-cnt-group">
                <label htmlFor="cnt-email" className="clx-cnt-label">
                  Your email address <span className="clx-cnt-required">*</span>
                </label>
                <span className="clx-cnt-helper">
                  Make sure to enter a valid, active email address.
                </span>
                <input
                  id="cnt-email"
                  type="email"
                  required
                  className="clx-cnt-input"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="clx-cnt-group">
                <label htmlFor="cnt-location" className="clx-cnt-label">
                  Location <span className="clx-cnt-required">*</span>
                </label>
                <input
                  id="cnt-location"
                  type="text"
                  required
                  className="clx-cnt-input"
                  placeholder="Phuthaditjhaba, Free State"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              {/* Custom Connection Dropdown */}
              <div className="clx-cnt-group">
                <span className="clx-cnt-label">
                  I am completing this form in connection with my:{' '}
                  <span className="clx-cnt-required">*</span>
                </span>
                <div
                  className="clx-cnt-select"
                  data-open={openDropdown === 'context'}
                >
                  <button
                    type="button"
                    className="clx-cnt-select-trigger"
                    onClick={() =>
                      setOpenDropdown((d) => (d === 'context' ? null : 'context'))
                    }
                  >
                    <span>{selectedConnectionLabel}</span>
                    <span>▾</span>
                  </button>
                  {openDropdown === 'context' && (
                    <div className="clx-cnt-select-menu">
                      {CONNECTION_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          className="clx-cnt-select-option"
                          data-selected={connectionType === opt.value}
                          onClick={() => {
                            setConnectionType(opt.value);
                            setOpenDropdown(null);
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Conditional Business Fields */}
              {connectionType === 'business' && (
                <>
                  <div className="clx-cnt-group">
                    <span className="clx-cnt-label">
                      Industry <span className="clx-cnt-required">*</span>
                    </span>
                    <div
                      className="clx-cnt-select"
                      data-open={openDropdown === 'industry'}
                    >
                      <button
                        type="button"
                        className="clx-cnt-select-trigger"
                        onClick={() =>
                          setOpenDropdown((d) =>
                            d === 'industry' ? null : 'industry'
                          )
                        }
                      >
                        <span>{selectedIndustryLabel}</span>
                        <span>▾</span>
                      </button>
                      {openDropdown === 'industry' && (
                        <div className="clx-cnt-select-menu">
                          {INDUSTRY_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              className="clx-cnt-select-option"
                              data-selected={industry === opt.value}
                              onClick={() => {
                                setIndustry(opt.value);
                                setOpenDropdown(null);
                              }}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="clx-cnt-group">
                    <label htmlFor="cnt-bus-phone" className="clx-cnt-label">
                      Telephone Number <span className="clx-cnt-required">*</span>
                    </label>
                    <input
                      id="cnt-bus-phone"
                      type="tel"
                      required
                      className="clx-cnt-input"
                      placeholder="(012) 000-0000"
                      value={businessPhone}
                      onChange={(e) => setBusinessPhone(e.target.value)}
                    />
                  </div>
                </>
              )}

              {/* Conditional Work Fields */}
              {connectionType === 'work' && (
                <>
                  <div className="clx-cnt-group">
                    <label htmlFor="cnt-role" className="clx-cnt-label">
                      Job Role <span className="clx-cnt-required">*</span>
                    </label>
                    <input
                      id="cnt-role"
                      type="text"
                      required
                      className="clx-cnt-input"
                      placeholder="e.g. IT Director, Operations Lead"
                      value={jobRole}
                      onChange={(e) => setJobRole(e.target.value)}
                    />
                  </div>

                  <div className="clx-cnt-group">
                    <label htmlFor="cnt-comp-phone" className="clx-cnt-label">
                      Company Telephone Number{' '}
                      <span className="clx-cnt-required">*</span>
                    </label>
                    <input
                      id="cnt-comp-phone"
                      type="tel"
                      required
                      className="clx-cnt-input"
                      placeholder="(078) 000 0000"
                      value={companyPhone}
                      onChange={(e) => setCompanyPhone(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="clx-cnt-group">
                <label htmlFor="cnt-inquiry" className="clx-cnt-label">
                  How can we help you?{' '}
                  <span className="clx-cnt-required">*</span>
                </label>
                <span className="clx-cnt-helper">
                  Please include specific details so we can address your proposal
                  efficiently.
                </span>
                <textarea
                  id="cnt-inquiry"
                  required
                  className="clx-cnt-textarea"
                  value={inquiryDetails}
                  onChange={(e) => setInquiryDetails(e.target.value)}
                />
              </div>

              <div className="clx-cnt-group">
                <label htmlFor="cnt-context" className="clx-cnt-label">
                  Project Context (Optional)
                </label>
                <span className="clx-cnt-helper">
                  Tell us about your app, timeline, or requirements.
                </span>
                <textarea
                  id="cnt-context"
                  className="clx-cnt-textarea"
                  style={{ minHeight: 86 }}
                  value={projectContext}
                  onChange={(e) => setProjectContext(e.target.value)}
                />
              </div>

              <div className="clx-cnt-group">
                <label htmlFor="cnt-referral" className="clx-cnt-label">
                  Referral (Optional)
                </label>
                <span className="clx-cnt-helper">
                  If you have already been in touch with someone on the Croloft
                  team, please indicate their name.
                </span>
                <input
                  id="cnt-referral"
                  type="text"
                  className="clx-cnt-input"
                  value={previousContact}
                  onChange={(e) => setPreviousContact(e.target.value)}
                />
              </div>

              <div className="clx-cnt-submit-section">
                <button
                  type="submit"
                  disabled={submitting}
                  className="clx-cnt-submit-btn"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
                <span className="clx-cnt-disclaimer">
                  Do not submit passwords, payments or your identity through this
                  form.{' '}
                  <button
                    type="button"
                    className="clx-cnt-report-link"
                    onClick={() => {
                      setReportNotice(null);
                      setReportOpen(true);
                    }}
                  >
                    Report malicious form
                  </button>
                  .
                </span>
              </div>
            </form>
          </>
        )}
      </div>

      {/* Report Modal */}
      {reportOpen && (
        <div
          className="clx-cnt-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setReportOpen(false)}
        >
          <div
            className="clx-cnt-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="clx-cnt-modal-head">
              <h2 className="clx-cnt-modal-title">Report a malicious form</h2>
              <button
                type="button"
                className="clx-cnt-close-btn"
                aria-label="Close modal"
                onClick={() => setReportOpen(false)}
              >
                &times;
              </button>
            </div>

            <p style={{ fontSize: 14, color: '#4b5563', marginTop: 0 }}>
              Please briefly describe how this form is being misused. Our
              security team will review your report.
            </p>

            {reportNotice && <div className="clx-cnt-error">{reportNotice}</div>}

            <form onSubmit={handleReportSubmit}>
              {REPORT_REASONS.map((reason) => (
                <label key={reason} className="clx-cnt-radio-row">
                  <input
                    type="radio"
                    name="report_reason"
                    checked={reportReason === reason}
                    onChange={() => setReportReason(reason)}
                  />
                  <span>{reason}</span>
                </label>
              ))}

              <textarea
                className="clx-cnt-textarea"
                style={{ minHeight: 84, marginTop: 10 }}
                placeholder="Additional details..."
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
              />

              <div className="clx-cnt-modal-footer">
                <button
                  type="button"
                  className="clx-cnt-btn-secondary"
                  onClick={() => setReportOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reportSubmitting}
                  className="clx-cnt-btn-primary"
                >
                  {reportSubmitting ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}