'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CapabilityRecord } from '@/lib/capabilities-shared';
import './capabilities.css';

interface Props {
  backHref: string;
  backLabel: string;
  item: CapabilityRecord;
}

export function CapabilityDetail({ backHref, backLabel, item }: Props) {
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(
    item.faqs[0] ? [item.faqs[0].id] : []
  );

  function toggleFaq(id: string) {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  return (
    <main className="clx-cap-shell">
      <div className="clx-cap-container" style={{ maxWidth: 860 }}>
        <Link href={backHref} className="clx-cap-back">
          ← {backLabel}
        </Link>

        <header style={{ marginTop: 22 }}>
          <p className="clx-cap-eyebrow">Capability</p>
          <h1 className="clx-cap-title">{item.title}</h1>
          <p className="clx-cap-subtitle">{item.short_description}</p>
        </header>

        {item.sections.map((section) => (
          <section key={section.id} className="clx-cap-section">
            <h2 className="clx-cap-section-title">{section.title}</h2>
            <p className="clx-cap-section-body">{section.description}</p>
          </section>
        ))}

        {/* Always-present FAQ accordion */}
        <section className="clx-cap-section" aria-label="Frequently Asked Questions">
          <h2 className="clx-cap-section-title">FAQ</h2>

          {item.faqs.length === 0 ? (
            <p className="clx-cap-section-body">
              No questions added for this capability yet.
            </p>
          ) : (
            <div className="clx-cap-faq-list">
              {item.faqs.map((faq) => {
                const isOpen = openFaqIds.includes(faq.id);
                return (
                  <div key={faq.id} className="clx-cap-faq-item">
                    <button
                      type="button"
                      className="clx-cap-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => toggleFaq(faq.id)}
                    >
                      <span>{faq.question}</span>
                      <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <div className="clx-cap-faq-panel">{faq.answer}</div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}