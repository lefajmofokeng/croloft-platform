import Link from 'next/link';
import {
  LEARN_CATEGORIES,
  type LearnArticleItem,
} from '@/lib/learn-articles';
import '@/components/product-news/product-news.css';

interface Props {
  initial?: LearnArticleItem | null;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

export function LearnForm({ initial, action, submitLabel }: Props) {
  return (
    <form action={action} className="clx-pn-form">
      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="lr-title">Title</label>
          <input
            id="lr-title"
            name="title"
            required
            defaultValue={initial?.title ?? ''}
            className="clx-pn-input"
            placeholder="e.g. How to Verify Webhook Signatures"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="lr-slug">Slug (optional — auto-generated)</label>
          <input
            id="lr-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            className="clx-pn-input"
            placeholder="how-to-verify-webhook-signatures"
          />
        </div>
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="lr-author">Writer Name</label>
          <input
            id="lr-author"
            name="author_name"
            required
            defaultValue={initial?.author_name ?? ''}
            className="clx-pn-input"
            placeholder="e.g. Lefa Mofokeng"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="lr-category">Category</label>
          <select
            id="lr-category"
            name="category"
            defaultValue={initial?.category ?? 'Guides'}
            className="clx-pn-select"
          >
            {LEARN_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="clx-pn-field">
          <label htmlFor="lr-audience">Audience</label>
          <select
            id="lr-audience"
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
        <label htmlFor="lr-summary">Summary</label>
        <input
          id="lr-summary"
          name="summary"
          required
          defaultValue={initial?.summary ?? ''}
          className="clx-pn-input"
          placeholder="Short one-sentence overview shown on cards."
        />
      </div>

      <div className="clx-pn-field">
        <label htmlFor="lr-body">Body</label>
        <textarea
          id="lr-body"
          name="body"
          rows={12}
          required
          defaultValue={initial?.body ?? ''}
          className="clx-pn-textarea"
          placeholder="Write the full article here..."
        />
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="lr-cover-file">Upload Cover Image (PNG, JPG, WebP — max 5 MB)</label>
          <input
            id="lr-cover-file"
            name="cover_image_file"
            type="file"
            accept="image/*"
            className="clx-pn-input"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="lr-cover">Or Paste Image URL</label>
          <input
            id="lr-cover"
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
        <Link href="/admin/learn" className="clx-pn-btn clx-pn-btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}