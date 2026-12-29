'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CAPABILITY_AUDIENCES,
  PRESET_CAPABILITY_SECTIONS,
  type CapabilityAudience,
  type CapabilityFaqItem,
  type CapabilityRecord,
  type CapabilitySection,
  type CapabilitySectionKey,
} from '@/lib/capabilities-shared';
import { saveCapabilityAction } from './actions';
import '@/app/(public)/careers/careers.css';

interface Props {
  initial?: CapabilityRecord | null;
  submitLabel: string;
}

export function CapabilityForm({ initial, submitLabel }: Props) {
  const [sections, setSections] = useState<CapabilitySection[]>(
    initial?.sections ?? []
  );
  const [faqs, setFaqs] = useState<CapabilityFaqItem[]>(
    initial?.faqs?.length
      ? initial.faqs
      : [{ id: 'faq-1', question: '', answer: '' }]
  );

  // Section picker state
  const [secChoice, setSecChoice] = useState<CapabilitySectionKey>('how_we_do_it');
  const [secTitle, setSecTitle] = useState('How we do it');
  const [secDesc, setSecDesc] = useState('');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleChoiceChange(next: CapabilitySectionKey) {
    setSecChoice(next);
    if (next === 'how_we_do_it') setSecTitle('How we do it');
    else if (next === 'who_is_it_for') setSecTitle('Who is it for');
    else setSecTitle('');
  }

  function addSection() {
    const title = secTitle.trim();
    const description = secDesc.trim();
    if (!title || !description) return;
    setSections((prev) => [
      ...prev,
      { id: crypto.randomUUID(), key: secChoice, title, description },
    ]);
    setSecDesc('');
    if (secChoice === 'custom') setSecTitle('');
  }

  function removeSection(id: string) {
    setSections((prev) => prev.filter((s) => s.id !== id));
  }

  function updateFaq(id: string, field: 'question' | 'answer', value: string) {
    setFaqs((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  }

  function addFaq() {
    setFaqs((prev) => [...prev, { id: crypto.randomUUID(), question: '', answer: '' }]);
  }

  function removeFaq(id: string) {
    setFaqs((prev) => (prev.length <= 1 ? prev : prev.filter((f) => f.id !== id)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      const formData = new FormData(e.currentTarget);
      await saveCapabilityAction(initial?.id ?? null, formData);
    } catch (err) {
      setSaving(false);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save.');
    }
  }

  const activePreset = PRESET_CAPABILITY_SECTIONS.find((p) => p.key === secChoice);

  return (
    <form onSubmit={handleSubmit} className="clx-car-form-card">
      <input type="hidden" name="sections_json" value={JSON.stringify(sections)} />
      <input type="hidden" name="faqs_json" value={JSON.stringify(faqs)} />

      <div className="clx-car-filters" style={{ marginTop: 0 }}>
        <div className="clx-car-field">
          <label htmlFor="cap-title" className="clx-car-label">
            Title *
          </label>
          <input
            id="cap-title"
            name="title"
            required
            defaultValue={initial?.title ?? ''}
            placeholder="e.g., AI Autofills or API Development"
            className="clx-car-input"
          />
        </div>

        <div className="clx-car-field">
          <label htmlFor="cap-slug" className="clx-car-label">
            Slug (optional)
          </label>
          <input
            id="cap-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            placeholder="ai-autofills"
            className="clx-car-input"
          />
        </div>

        <div className="clx-car-field">
          <label htmlFor="cap-audience" className="clx-car-label">
            Audience
          </label>
          <select
            id="cap-audience"
            name="audience"
            defaultValue={(initial?.audience ?? 'all') as CapabilityAudience}
            className="clx-car-select"
          >
            {CAPABILITY_AUDIENCES.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="clx-car-field">
        <label htmlFor="cap-short" className="clx-car-label">
          Short Description (shown on list cards) *
        </label>
        <textarea
          id="cap-short"
          name="short_description"
          rows={2}
          required
          defaultValue={initial?.short_description ?? ''}
          placeholder="One or two crisp sentences summarizing what Croloft can build."
          className="clx-car-textarea"
        />
      </div>

      {/* Optional Sections Picker */}
      <h3 className="clx-car-section-title">Detail Sections (Optional)</h3>
      {sections.map((s) => (
        <div
          key={s.id}
          style={{
            padding: 12,
            border: '1px solid #dde3ec',
            borderRadius: 6,
            marginBottom: 10,
            background: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <strong>{s.title}</strong>
            <button
              type="button"
              className="clx-car-btn clx-car-btn-danger"
              style={{ height: 28, padding: '0 10px' }}
              onClick={() => removeSection(s.id)}
            >
              Remove
            </button>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#475569' }}>
            {s.description}
          </p>
        </div>
      ))}

      <div className="clx-car-filters" style={{ marginTop: 0 }}>
        <div className="clx-car-field">
          <label className="clx-car-label">Choose Section Type</label>
          <select
            className="clx-car-select"
            value={secChoice}
            onChange={(e) => handleChoiceChange(e.target.value as CapabilitySectionKey)}
          >
            <option value="how_we_do_it">How we do it</option>
            <option value="who_is_it_for">Who is it for</option>
            <option value="custom">Custom Section</option>
          </select>
        </div>
        <div className="clx-car-field" style={{ gridColumn: 'span 2' }}>
          <label className="clx-car-label">Section Title</label>
          <input
            type="text"
            className="clx-car-input"
            value={secTitle}
            onChange={(e) => setSecTitle(e.target.value)}
            placeholder="e.g., How we do it"
          />
        </div>
      </div>

      <div className="clx-car-field">
        <textarea
          rows={3}
          className="clx-car-textarea"
          value={secDesc}
          onChange={(e) => setSecDesc(e.target.value)}
          placeholder={activePreset?.placeholder ?? 'Write the section description...'}
        />
        <button
          type="button"
          className="clx-car-btn clx-car-btn-secondary"
          style={{ marginTop: 8 }}
          onClick={addSection}
        >
          + Add Section
        </button>
      </div>

      {/* Always-Ready FAQ Builder */}
      <h3 className="clx-car-section-title">FAQ (Always Included — Accordion on Detail)</h3>
      {faqs.map((faq, idx) => (
        <div
          key={faq.id}
          style={{
            padding: 14,
            border: '1px solid #dde3ec',
            borderRadius: 6,
            marginBottom: 12,
            background: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span className="clx-car-label" style={{ margin: 0 }}>
              Question #{idx + 1}
            </span>
            {faqs.length > 1 && (
              <button
                type="button"
                className="clx-car-btn clx-car-btn-danger"
                style={{ height: 26, padding: '0 10px' }}
                onClick={() => removeFaq(faq.id)}
              >
                Remove
              </button>
            )}
          </div>
          <input
            type="text"
            className="clx-car-input"
            placeholder="Question"
            value={faq.question}
            onChange={(e) => updateFaq(faq.id, 'question', e.target.value)}
            style={{ marginBottom: 8 }}
          />
          <textarea
            rows={2}
            className="clx-car-textarea"
            placeholder="Answer"
            value={faq.answer}
            onChange={(e) => updateFaq(faq.id, 'answer', e.target.value)}
          />
        </div>
      ))}

      <button
        type="button"
        className="clx-car-btn clx-car-btn-secondary"
        style={{ marginBottom: 20 }}
        onClick={addFaq}
      >
        + Add FAQ Item
      </button>

      <div className="clx-car-filters" style={{ marginTop: 0 }}>
        <div className="clx-car-field">
          <label htmlFor="cap-order" className="clx-car-label">
            Sort Order
          </label>
          <input
            id="cap-order"
            name="sort_order"
            type="number"
            defaultValue={initial?.sort_order ?? 0}
            className="clx-car-input"
          />
        </div>
        <div className="clx-car-field" style={{ display: 'flex', alignItems: 'center' }}>
          <label className="clx-car-option-label">
            <input
              type="checkbox"
              name="is_published"
              defaultChecked={initial?.is_published ?? false}
            />
            Published
          </label>
        </div>
      </div>

      {errorMsg && (
        <p style={{ color: 'var(--car-danger)', fontWeight: 600 }}>{errorMsg}</p>
      )}

      <div style={{ display: 'flex', gap: 10 }}>
        <button type="submit" disabled={saving} className="clx-car-btn">
          {saving ? 'Saving...' : submitLabel}
        </button>
        <Link href="/admin/capabilities" className="clx-car-btn clx-car-btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}