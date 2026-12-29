'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CAREER_DEPARTMENTS,
  DEFAULT_APPLICATION_FIELDS,
  type CareerDetailSection,
  type CareerFieldType,
  type CareerFormField,
  type CareerJob,
} from '@/lib/careers-shared';
import { saveJobAction } from './actions';
import '@/app/(public)/careers/careers.css';

interface Props {
  initial?: CareerJob | null;
  submitLabel: string;
}

export function JobBuilderForm({ initial, submitLabel }: Props) {
  const [sections, setSections] = useState<CareerDetailSection[]>(
    initial?.detail_sections ?? []
  );
  const [fields, setFields] = useState<CareerFormField[]>(
    initial?.application_fields?.length
      ? initial.application_fields
      : DEFAULT_APPLICATION_FIELDS
  );

  const [secHeading, setSecHeading] = useState('');
  const [secItems, setSecItems] = useState('');

  const [fieldLabel, setFieldLabel] = useState('');
  const [fieldType, setFieldType] = useState<CareerFieldType>('input');
  const [fieldRequired, setFieldRequired] = useState(true);
  const [fieldOptions, setFieldOptions] = useState('');
  const [fieldAccept, setFieldAccept] = useState('.pdf,.doc,.docx');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function addSection() {
    const heading = secHeading.trim();
    const items = secItems
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!heading || items.length === 0) return;
    setSections((prev) => [
      ...prev,
      { id: crypto.randomUUID(), heading, items },
    ]);
    setSecHeading('');
    setSecItems('');
  }

  function addField() {
    const label = fieldLabel.trim();
    if (!label) return;
    const options =
      fieldType === 'radio' || fieldType === 'dropdown'
        ? fieldOptions
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean)
        : undefined;

    setFields((prev) => [
      ...prev,
      {
        id: `${label.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Date.now()}`,
        label,
        type: fieldType,
        required: fieldRequired,
        ...(options ? { options } : {}),
        ...(fieldType === 'file' ? { accept: fieldAccept.trim() || '.pdf' } : {}),
      },
    ]);
    setFieldLabel('');
    setFieldOptions('');
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      const formData = new FormData(e.currentTarget);
      await saveJobAction(initial?.id ?? null, formData);
    } catch (err) {
      setSaving(false);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save job.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="clx-car-form-card">
      <input
        type="hidden"
        name="detail_sections_json"
        value={JSON.stringify(sections)}
      />
      <input
        type="hidden"
        name="application_fields_json"
        value={JSON.stringify(fields)}
      />

      <div className="clx-car-filters" style={{ marginTop: 0 }}>
        <div className="clx-car-field">
          <label htmlFor="job-title" className="clx-car-label">
            Job Title *
          </label>
          <input
            id="job-title"
            name="title"
            required
            defaultValue={initial?.title ?? ''}
            className="clx-car-input"
          />
        </div>
        <div className="clx-car-field">
          <label htmlFor="job-slug" className="clx-car-label">
            Slug (optional)
          </label>
          <input
            id="job-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            className="clx-car-input"
          />
        </div>
        <div className="clx-car-field">
          <label htmlFor="job-dept" className="clx-car-label">
            Department
          </label>
          <select
            id="job-dept"
            name="department"
            defaultValue={initial?.department ?? 'Engineering'}
            className="clx-car-select"
          >
            {CAREER_DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="clx-car-filters" style={{ marginTop: 0 }}>
        <div className="clx-car-field">
          <label htmlFor="job-loc" className="clx-car-label">
            Location *
          </label>
          <input
            id="job-loc"
            name="location"
            required
            defaultValue={initial?.location ?? 'Phuthaditjhaba, Free State'}
            className="clx-car-input"
          />
        </div>
        <div className="clx-car-field">
          <label htmlFor="job-type" className="clx-car-label">
            Employment Type
          </label>
          <input
            id="job-type"
            name="employment_type"
            defaultValue={initial?.employment_type ?? 'Full-time · Hybrid'}
            className="clx-car-input"
          />
        </div>
      </div>

      <div className="clx-car-filters" style={{ marginTop: 0 }}>
        <div className="clx-car-field">
          <label htmlFor="job-from" className="clx-car-label">
            Applications Open From (optional)
          </label>
          <input
            id="job-from"
            name="apply_from"
            type="date"
            defaultValue={initial?.apply_from ?? ''}
            className="clx-car-input"
          />
        </div>
        <div className="clx-car-field">
          <label htmlFor="job-until" className="clx-car-label">
            Applications Close On (optional)
          </label>
          <input
            id="job-until"
            name="apply_until"
            type="date"
            defaultValue={initial?.apply_until ?? ''}
            className="clx-car-input"
          />
        </div>
      </div>

      <div className="clx-car-field">
        <label htmlFor="job-summary" className="clx-car-label">
          Summary *
        </label>
        <input
          id="job-summary"
          name="summary"
          required
          defaultValue={initial?.summary ?? ''}
          className="clx-car-input"
        />
      </div>

      <div className="clx-car-field">
        <label htmlFor="job-about" className="clx-car-label">
          About the Role *
        </label>
        <textarea
          id="job-about"
          name="about_role"
          rows={5}
          required
          defaultValue={initial?.about_role ?? ''}
          className="clx-car-textarea"
        />
      </div>

      <div className="clx-car-field">
        <label htmlFor="job-req" className="clx-car-label">
          Requirements (one per line)
        </label>
        <textarea
          id="job-req"
          name="requirements_text"
          rows={5}
          defaultValue={(initial?.requirements ?? []).join('\n')}
          className="clx-car-textarea"
        />
      </div>

      <h3 className="clx-car-section-title">Extra Job Detail Sections</h3>
      {sections.map((sec) => (
        <div key={sec.id} className="clx-car-field">
          <strong>{sec.heading}</strong> ({sec.items.length} items){' '}
          <button
            type="button"
            className="clx-car-btn clx-car-btn-danger"
            style={{ height: 30, padding: '0 10px', marginLeft: 8 }}
            onClick={() =>
              setSections((prev) => prev.filter((s) => s.id !== sec.id))
            }
          >
            Remove
          </button>
        </div>
      ))}
      <div className="clx-car-field">
        <input
          type="text"
          className="clx-car-input"
          placeholder="Section heading (e.g., Nice to Haves or Benefits)"
          value={secHeading}
          onChange={(e) => setSecHeading(e.target.value)}
          style={{ marginBottom: 8 }}
        />
        <textarea
          rows={3}
          className="clx-car-textarea"
          placeholder="Bullet items (one per line)"
          value={secItems}
          onChange={(e) => setSecItems(e.target.value)}
        />
        <button
          type="button"
          onClick={addSection}
          className="clx-car-btn clx-car-btn-secondary"
          style={{ marginTop: 8 }}
        >
          + Add Detail Section
        </button>
      </div>

      <h3 className="clx-car-section-title">
        Application Form Builder (Radio, Dropdown, Input, File Upload)
      </h3>
      {fields.map((f) => (
        <div key={f.id} className="clx-car-field">
          <strong>{f.label}</strong> — <code>{f.type}</code>
          {f.required ? ' (required)' : ' (optional)'}
          {f.options?.length ? ` [${f.options.join(', ')}]` : ''}
          <button
            type="button"
            className="clx-car-btn clx-car-btn-danger"
            style={{ height: 28, padding: '0 10px', marginLeft: 8 }}
            onClick={() => setFields((prev) => prev.filter((x) => x.id !== f.id))}
          >
            Remove
          </button>
        </div>
      ))}

      <div className="clx-car-filters" style={{ marginTop: 0 }}>
        <input
          type="text"
          className="clx-car-input"
          placeholder="Field label (e.g., Portfolio URL)"
          value={fieldLabel}
          onChange={(e) => setFieldLabel(e.target.value)}
        />
        <select
          className="clx-car-select"
          value={fieldType}
          onChange={(e) => setFieldType(e.target.value as CareerFieldType)}
        >
          <option value="input">Input (Text)</option>
          <option value="radio">Radio Buttons</option>
          <option value="dropdown">Dropdown (Select)</option>
          <option value="file">File Upload</option>
        </select>
        <label className="clx-car-option-label">
          <input
            type="checkbox"
            checked={fieldRequired}
            onChange={(e) => setFieldRequired(e.target.checked)}
          />
          Required
        </label>
      </div>

      {(fieldType === 'radio' || fieldType === 'dropdown') && (
        <div className="clx-car-field">
          <input
            type="text"
            className="clx-car-input"
            placeholder="Comma-separated options (e.g., Yes, No, Remote only)"
            value={fieldOptions}
            onChange={(e) => setFieldOptions(e.target.value)}
          />
        </div>
      )}

      {fieldType === 'file' && (
        <div className="clx-car-field">
          <input
            type="text"
            className="clx-car-input"
            placeholder="Accepted extensions (e.g., .pdf,.doc,.docx)"
            value={fieldAccept}
            onChange={(e) => setFieldAccept(e.target.value)}
          />
        </div>
      )}

      <button
        type="button"
        onClick={addField}
        className="clx-car-btn clx-car-btn-secondary"
        style={{ marginBottom: 20 }}
      >
        + Add Application Field
      </button>

      <div className="clx-car-field">
        <label className="clx-car-option-label">
          <input
            type="checkbox"
            name="is_published"
            defaultChecked={initial?.is_published ?? false}
          />
          Published on /careers
        </label>
      </div>

      {errorMsg && (
        <p style={{ color: 'var(--car-danger)', fontWeight: 600 }}>{errorMsg}</p>
      )}

      <div style={{ display: 'flex', gap: 10 }}>
        <button type="submit" disabled={saving} className="clx-car-btn">
          {saving ? 'Saving...' : submitLabel}
        </button>
        <Link href="/admin/careers" className="clx-car-btn clx-car-btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}