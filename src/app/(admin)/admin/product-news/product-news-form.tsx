import Link from 'next/link';
import {
  PRODUCT_NEWS_CATEGORIES,
  type ProductNewsItem,
} from '@/lib/product-news';
import '@/components/product-news/product-news.css';

interface Props {
  initial?: ProductNewsItem | null;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

export function ProductNewsForm({ initial, action, submitLabel }: Props) {
  return (
    <form action={action} className="clx-pn-form">
      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="pn-title">Title</label>
          <input
            id="pn-title"
            name="title"
            required
            defaultValue={initial?.title ?? ''}
            className="clx-pn-input"
            placeholder="e.g. Webhook Signature v2 Rollout"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="pn-slug">Slug (optional — auto-generated)</label>
          <input
            id="pn-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            className="clx-pn-input"
            placeholder="webhook-signature-v2-rollout"
          />
        </div>
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="pn-category">Category</label>
          <select
            id="pn-category"
            name="category"
            defaultValue={initial?.category ?? 'Release'}
            className="clx-pn-select"
          >
            {PRODUCT_NEWS_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="clx-pn-field">
          <label htmlFor="pn-version">Version Tag</label>
          <input
            id="pn-version"
            name="version_tag"
            defaultValue={initial?.version_tag ?? ''}
            className="clx-pn-input"
            placeholder="v2.4.0"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="pn-audience">Audience</label>
          <select
            id="pn-audience"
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
        <label htmlFor="pn-summary">Summary</label>
        <input
          id="pn-summary"
          name="summary"
          required
          defaultValue={initial?.summary ?? ''}
          className="clx-pn-input"
          placeholder="Short one-sentence overview shown in cards and metadata."
        />
      </div>

      <div className="clx-pn-field">
        <label htmlFor="pn-body">Body</label>
        <textarea
          id="pn-body"
          name="body"
          rows={10}
          required
          defaultValue={initial?.body ?? ''}
          className="clx-pn-textarea"
          placeholder="Full release notes..."
        />
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="pn-cover-file">Upload Cover Image (PNG, JPG, WebP — max 5 MB)</label>
          <input
            id="pn-cover-file"
            name="cover_image_file"
            type="file"
            accept="image/*"
            className="clx-pn-input"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="pn-cover">Or Paste Image URL</label>
          <input
            id="pn-cover"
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
        <Link href="/admin/product-news" className="clx-pn-btn clx-pn-btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}