import Link from 'next/link';
import {
  RESEARCH_CATEGORIES,
  type ResearchPaperItem,
} from '@/lib/research-papers';
import '@/components/product-news/product-news.css';

interface Props {
  initial?: ResearchPaperItem | null;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

export function ResearchForm({ initial, action, submitLabel }: Props) {
  return (
    <form action={action} className="clx-pn-form">
      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="rp-title">Title</label>
          <input
            id="rp-title"
            name="title"
            required
            defaultValue={initial?.title ?? ''}
            className="clx-pn-input"
            placeholder="e.g. Zero-Trust Webhook Verification at Scale"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="rp-slug">Slug (optional — auto-generated)</label>
          <input
            id="rp-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            className="clx-pn-input"
            placeholder="zero-trust-webhook-verification"
          />
        </div>
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="rp-author">Author / Writer Name</label>
          <input
            id="rp-author"
            name="author_name"
            required
            defaultValue={initial?.author_name ?? ''}
            className="clx-pn-input"
            placeholder="e.g. Lefa Mofokeng"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="rp-category">Category</label>
          <select
            id="rp-category"
            name="category"
            defaultValue={initial?.category ?? 'Applied AI'}
            className="clx-pn-select"
          >
            {RESEARCH_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="clx-pn-field">
          <label htmlFor="rp-year">Year</label>
          <input
            id="rp-year"
            name="publication_year"
            type="number"
            min={1990}
            max={2100}
            defaultValue={initial?.publication_year ?? 2026}
            className="clx-pn-input"
          />
        </div>
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="rp-audience">Audience</label>
          <select
            id="rp-audience"
            name="audience"
            defaultValue={initial?.audience ?? 'both'}
            className="clx-pn-select"
          >
            <option value="both">Public + Client Console</option>
            <option value="public">Public Only</option>
            <option value="console">Client Console Only</option>
          </select>
        </div>

        <div className="clx-pn-field">
          <label htmlFor="rp-url">External PDF / Paper Link (optional)</label>
          <input
            id="rp-url"
            name="paper_url"
            defaultValue={initial?.paper_url ?? ''}
            className="clx-pn-input"
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="clx-pn-field">
        <label htmlFor="rp-summary">Abstract / Summary</label>
        <input
          id="rp-summary"
          name="summary"
          required
          defaultValue={initial?.summary ?? ''}
          className="clx-pn-input"
          placeholder="Concise abstract shown on cards and metadata."
        />
      </div>

      <div className="clx-pn-field">
        <label htmlFor="rp-body">Paper Body / Notes</label>
        <textarea
          id="rp-body"
          name="body"
          rows={12}
          required
          defaultValue={initial?.body ?? ''}
          className="clx-pn-textarea"
          placeholder="Full research text, methodology, findings..."
        />
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="rp-cover-file">Upload Cover Image (PNG, JPG, WebP — max 5 MB)</label>
          <input
            id="rp-cover-file"
            name="cover_image_file"
            type="file"
            accept="image/*"
            className="clx-pn-input"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="rp-cover">Or Paste Image URL</label>
          <input
            id="rp-cover"
            name="cover_image_url"
            defaultValue={initial?.cover_image_url ?? ''}
            className="clx-pn-input"
            placeholder="https://..."
          />
        </div>
      </div>

      {initial?.cover_image_url && (
        <div className="clx-pn-field">
          <label>Current Cover Image</label>
          <img
            src={initial.cover_image_url}
            alt={initial.title}
            style={{ maxWidth: 260, borderRadius: 6, border: '1px solid #dde3ec' }}
          />
        </div>
      )}

      <div className="clx-pn-actions">
        <label className="clx-pn-checkbox">
          <input
            type="checkbox"
            name="is_featured"
            defaultChecked={initial?.is_featured ?? false}
          />
          Highlight in Top 3
        </label>

        <label className="clx-pn-checkbox">
          <input
            type="checkbox"
            name="is_published"
            defaultChecked={initial?.is_published ?? false}
          />
          Published
        </label>
      </div>

      <div className="clx-pn-actions">
        <button type="submit" className="clx-pn-btn">
          {submitLabel}
        </button>
        <Link href="/admin/research" className="clx-pn-btn clx-pn-btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}