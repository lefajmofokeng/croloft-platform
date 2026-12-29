'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PROTOCOL_ENVIRONMENTS } from '@/lib/developer-support-shared';
import { submitDeveloperSupportAction } from '@/app/(developers)/developers/support/actions';
import './developer-support.css';

export function DeveloperSupportForm() {
  const rootRef = useRef<HTMLDivElement>(null);

  const [developerOrAppName, setDeveloperOrAppName] = useState('');
  const [devEmail, setDevEmail] = useState('');
  const [clientIdOrHash, setClientIdOrHash] = useState('');
  const [protocolEnv, setProtocolEnv] = useState('');
  const [requestUri, setRequestUri] = useState('');
  const [payloadContext, setPayloadContext] = useState('');

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    if (!protocolEnv) {
      setErrorMsg('Please select a target protocol environment in Step 02.');
      return;
    }

    setSubmitting(true);
    const res = await submitDeveloperSupportAction({
      developer_or_app_name: developerOrAppName,
      dev_email: devEmail,
      client_id_or_hash: clientIdOrHash,
      protocol_environment: protocolEnv,
      request_uri: requestUri,
      payload_context: payloadContext,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not dispatch engineering payload.');
      return;
    }

    setTicketId(res.ticketId ?? 'queued');
  }

  return (
    <div ref={rootRef} className="clx-devsup-root">
      <section className="clx-devsup-hero">
        <div className="clx-devsup-container">
          <div className="clx-devsup-hero-inner">
            <Link href="/capabilities" className="clx-devsup-hero-link">
              What is Croloft?
            </Link>
            <h1 className="clx-devsup-hero-title">Developer Support</h1>
            <p className="clx-devsup-hero-desc">
              Submit API handshakes, webhook payloads, auth issues, or SDK
              stack traces directly to Croloft engineering.
            </p>
            <a href="#support-form" className="clx-devsup-pill-btn">
              Open Payload Form
            </a>
          </div>
        </div>
      </section>

      <section id="support-form" className="clx-devsup-section">
        <div className="clx-devsup-container">
          <div className="clx-devsup-grid">
            <div className="clx-devsup-sticky-title">
              <h1>Developer &amp; API Support</h1>
              <p className="clx-devsup-sticky-sub">
                Include your client identifier, target protocol, and sanitized
                request context so our engineers can reproduce quickly.
              </p>
            </div>

            <form className="clx-devsup-form" onSubmit={handleSubmit}>
              {errorMsg && (
                <div className="clx-devsup-notice clx-devsup-notice--error">
                  {errorMsg}
                </div>
              )}

              {ticketId && (
                <div className="clx-devsup-notice clx-devsup-notice--success">
                  Engineering payload queued (Ref: <strong>{ticketId}</strong>).
                  Our core team will follow up at <strong>{devEmail}</strong>.
                </div>
              )}

              <div className="clx-devsup-step">
                <span className="clx-devsup-step-label">
                  01 / Environment Handshake
                </span>
                <div className="clx-devsup-fields">
                  <input
                    type="text"
                    required
                    placeholder="Developer / App Name"
                    className="clx-devsup-input"
                    value={developerOrAppName}
                    onChange={(e) => setDeveloperOrAppName(e.target.value)}
                  />
                  <input
                    type="email"
                    required
                    placeholder="Dev Account Email Address"
                    className="clx-devsup-input"
                    value={devEmail}
                    onChange={(e) => setDevEmail(e.target.value)}
                  />
                  <input
                    type="text"
                    required
                    placeholder="App Client ID / Integration Hash"
                    className="clx-devsup-input clx-devsup-span-full"
                    value={clientIdOrHash}
                    onChange={(e) => setClientIdOrHash(e.target.value)}
                  />
                </div>
              </div>

              <div className="clx-devsup-step">
                <span className="clx-devsup-step-label">
                  02 / Select Target Protocol Environment
                </span>
                <div
                  className="clx-devsup-dropdown"
                  data-open={dropdownOpen}
                >
                  <button
                    type="button"
                    className="clx-devsup-drop-trigger"
                    onClick={() => setDropdownOpen((o) => !o)}
                  >
                    <span>{protocolEnv || 'Target Protocol/Endpoint...'}</span>
                    <span>▾</span>
                  </button>
                  {dropdownOpen && (
                    <div className="clx-devsup-drop-menu">
                      {PROTOCOL_ENVIRONMENTS.map((env) => (
                        <button
                          key={env}
                          type="button"
                          className="clx-devsup-drop-item"
                          data-selected={protocolEnv === env}
                          onClick={() => {
                            setProtocolEnv(env);
                            setDropdownOpen(false);
                          }}
                        >
                          {env}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="clx-devsup-step">
                <span className="clx-devsup-step-label">
                  03 / Payload Parameters &amp; Error Context
                </span>
                <div className="clx-devsup-fields">
                  <input
                    type="text"
                    required
                    placeholder="Request URI / Resource Route"
                    className="clx-devsup-input clx-devsup-span-full"
                    value={requestUri}
                    onChange={(e) => setRequestUri(e.target.value)}
                  />
                  <textarea
                    required
                    placeholder="Paste relevant header specifications, JSON payloads, schema mutations, or terminal stack traces..."
                    className="clx-devsup-textarea clx-devsup-span-full"
                    value={payloadContext}
                    onChange={(e) => setPayloadContext(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="clx-devsup-submit"
              >
                {submitting
                  ? 'Dispatching...'
                  : 'Dispatch Engineering Payload →'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}