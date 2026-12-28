import Link from 'next/link';
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_LETTERS,
  type GlossaryTermItem,
} from '@/lib/glossary';
import '@/app/(public)/glossary/glossary.css';

interface Props {
  initial?: GlossaryTermItem | null;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

export function GlossaryForm({ initial, action, submitLabel }: Props) {
  return (
    <form action={action} className="clx-gl-form">
      <div className="clx-gl-row">
        <div className="clx-gl-field">
          <label htmlFor="gl-term">Term</label>
          <input
            id="gl-term"
            name="term"
            required
            defaultValue={initial?.term ?? ''}
            className="clx-gl-input"
            placeholder="e.g. Row-Level Security (RLS)"
          />
        </div>

        <div className="clx-gl-field">
          <label htmlFor="gl-slug">Slug (optional — auto-generated)</label>
          <input
            id="gl-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            className="clx-gl-input"
            placeholder="row-level-security"
          />
        </div>
      </div>

      <div className="clx-gl-row">
        <div className="clx-gl-field">
          <label htmlFor="gl-letter">Letter (auto if left as Auto)</label>
          <select
            id="gl-letter"
            name="letter"
            defaultValue={initial?.letter ?? ''}
            className="clx-gl-select"
          >
            <option value="">Auto (from first letter)</option>
            {GLOSSARY_LETTERS.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
              </option>
            ))}
          </select>
        </div>

        <div className="clx-gl-field">
          <label htmlFor="gl-category">Category</label>
          <select
            id="gl-category"
            name="category"
            defaultValue={initial?.category ?? 'Software'}
            className="clx-gl-select"
          >
            {GLOSSARY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="clx-gl-field">
          <label htmlFor="gl-audience">Audience</label>
          <select
            id="gl-audience"
            name="audience"
            defaultValue={initial?.audience ?? 'both'}
            className="clx-gl-select"
          >
            <option value="both">Public + Client Console</option>
            <option value="public">Public Only</option>
            <option value="console">Client Console Only</option>
          </select>
        </div>
      </div>

      <div className="clx-gl-field">
        <label htmlFor="gl-short">Short Definition (shown on directory card)</label>
        <input
          id="gl-short"
          name="short_definition"
          required
          defaultValue={initial?.short_definition ?? ''}
          className="clx-gl-input"
          placeholder="1–2 sentence summary of the term."
        />
      </div>

      <div className="clx-gl-field">
        <label htmlFor="gl-full">Full Definition</label>
        <textarea
          id="gl-full"
          name="full_definition"
          rows={12}
          required
          defaultValue={initial?.full_definition ?? ''}
          className="clx-gl-textarea"
          placeholder="Detailed explanation, context, and practical examples..."
        />
      </div>

      <label className="clx-gl-checkbox">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={initial?.is_published ?? false}
        />
        Published
      </label>

      <div className="clx-gl-actions">
        <button type="submit" className="clx-gl-btn">
          {submitLabel}
        </button>
        <Link href="/admin/glossary" className="clx-gl-btn clx-gl-btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}