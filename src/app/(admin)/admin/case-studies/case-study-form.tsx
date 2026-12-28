import Link from 'next/link';
import {
  CASE_STUDY_CATEGORIES,
  CASE_STUDY_INDUSTRIES,
  type CaseStudyItem,
} from '@/lib/case-studies';
import '@/components/product-news/product-news.css';

interface Props {
  initial?: CaseStudyItem | null;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

export function CaseStudyForm({ initial, action, submitLabel }: Props) {
  return (
    <form action={action} className="clx-pn-form">
      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="cs-title">Title</label>
          <input
            id="cs-title"
            name="title"
            required
            defaultValue={initial?.title ?? ''}
            className="clx-pn-input"
            placeholder="e.g. Modernizing Campus Portals & 8-Campus Navigation"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="cs-slug">Slug (optional — auto-generated)</label>
          <input
            id="cs-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            className="clx-pn-input"
            placeholder="modernizing-campus-portals"
          />
        </div>
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="cs-client">Business / Client / Individual Name</label>
          <input
            id="cs-client"
            name="client_name"
            required
            defaultValue={initial?.client_name ?? ''}
            className="clx-pn-input"
            placeholder="e.g. Maluti TVET College"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="cs-industry">Industry</label>
          <select
            id="cs-industry"
            name="industry"
            defaultValue={initial?.industry ?? 'Education & TVET'}
            className="clx-pn-select"
          >
            {CASE_STUDY_INDUSTRIES.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
        </div>

        <div className="clx-pn-field">
          <label htmlFor="cs-category">Category</label>
          <select
            id="cs-category"
            name="category"
            defaultValue={initial?.category ?? 'Web Platform'}
            className="clx-pn-select"
          >
            {CASE_STUDY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="cs-metric">Headline Outcome (optional)</label>
          <input
            id="cs-metric"
            name="outcome_metric"
            defaultValue={initial?.outcome_metric ?? ''}
            className="clx-pn-input"
            placeholder="e.g. 60% faster inquiry routing"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="cs-audience">Audience</label>
          <select
            id="cs-audience"
            name="audience"
            defaultValue={initial?.audience ?? 'both'}
            className="clx-pn-select"
          >
            <option value="both">Public + Client Console</option>
            <option value="public">Public Only</option>
            <option value="console">Client Console Only</option>
          </select>
        </div>
      </div>

      <div className="clx-pn-field">
        <label htmlFor="cs-summary">Summary</label>
        <input
          id="cs-summary"
          name="summary"
          required
          defaultValue={initial?.summary ?? ''}
          className="clx-pn-input"
          placeholder="Short overview of the problem, solution, and result."
        />
      </div>

      <div className="clx-pn-field">
        <label htmlFor="cs-body">Full Case Study</label>
        <textarea
          id="cs-body"
          name="body"
          rows={12}
          required
          defaultValue={initial?.body ?? ''}
          className="clx-pn-textarea"
          placeholder="Challenge, architecture, implementation, and results..."
        />
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="cs-cover-file">Upload Cover Image (PNG, JPG, WebP — max 5 MB)</label>
          <input
            id="cs-cover-file"
            name="cover_image_file"
            type="file"
            accept="image/*"
            className="clx-pn-input"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="cs-cover">Or Paste Image URL</label>
          <input
            id="cs-cover"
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
        <Link href="/admin/case-studies" className="clx-pn-btn clx-pn-btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}