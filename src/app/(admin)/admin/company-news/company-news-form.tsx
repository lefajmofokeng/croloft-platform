import Link from 'next/link';
import {
  COMPANY_NEWS_CATEGORIES,
  type CompanyNewsItem,
} from '@/lib/company-news';
import '@/components/product-news/product-news.css';

interface Props {
  initial?: CompanyNewsItem | null;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

export function CompanyNewsForm({ initial, action, submitLabel }: Props) {
  return (
    <form action={action} className="clx-pn-form">
      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="cn-title">Title</label>
          <input
            id="cn-title"
            name="title"
            required
            defaultValue={initial?.title ?? ''}
            className="clx-pn-input"
            placeholder="e.g. Croloft Partners with Local Retail Network"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="cn-slug">Slug (optional — auto-generated)</label>
          <input
            id="cn-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            className="clx-pn-input"
            placeholder="croloft-partners-local-retail-network"
          />
        </div>
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="cn-category">Category</label>
          <select
            id="cn-category"
            name="category"
            defaultValue={initial?.category ?? 'News'}
            className="clx-pn-select"
          >
            {COMPANY_NEWS_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="clx-pn-field">
          <label htmlFor="cn-audience">Audience</label>
          <select
            id="cn-audience"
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
        <label htmlFor="cn-summary">Summary</label>
        <input
          id="cn-summary"
          name="summary"
          required
          defaultValue={initial?.summary ?? ''}
          className="clx-pn-input"
          placeholder="Short one-sentence overview shown on cards."
        />
      </div>

      <div className="clx-pn-field">
        <label htmlFor="cn-body">Body</label>
        <textarea
          id="cn-body"
          name="body"
          rows={10}
          required
          defaultValue={initial?.body ?? ''}
          className="clx-pn-textarea"
          placeholder="Full company announcement..."
        />
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="cn-cover-file">Upload Cover Image (PNG, JPG, WebP — max 5 MB)</label>
          <input
            id="cn-cover-file"
            name="cover_image_file"
            type="file"
            accept="image/*"
            className="clx-pn-input"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="cn-cover">Or Paste Image URL</label>
          <input
            id="cn-cover"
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
        <Link href="/admin/company-news" className="clx-pn-btn clx-pn-btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}