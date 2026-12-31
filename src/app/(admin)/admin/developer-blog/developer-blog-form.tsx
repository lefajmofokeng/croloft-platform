import Link from 'next/link';
import {
  DEVELOPER_BLOG_CATEGORIES,
  type DeveloperBlogPost,
} from '@/lib/developer-blog';
import '@/components/product-news/product-news.css';

interface Props {
  initial?: DeveloperBlogPost | null;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

const ACCEPTED_IMAGE_TYPES =
  'image/jpeg,image/png,image/webp,image/gif,image/avif';

export function DeveloperBlogForm({ initial, action, submitLabel }: Props) {
  return (
    <form action={action} className="clx-pn-form">
      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="db-title">Title</label>
          <input
            id="db-title"
            name="title"
            required
            defaultValue={initial?.title ?? ''}
            className="clx-pn-input"
            placeholder="e.g. Designing Idempotent Webhook Handlers"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="db-slug">Slug (optional — auto-generated)</label>
          <input
            id="db-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            className="clx-pn-input"
            placeholder="designing-idempotent-webhook-handlers"
          />
        </div>
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="db-author">Writer Name</label>
          <input
            id="db-author"
            name="author_name"
            required
            defaultValue={initial?.author_name ?? ''}
            className="clx-pn-input"
            placeholder="e.g. Lefa Mofokeng"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="db-category">Category</label>
          <select
            id="db-category"
            name="category"
            defaultValue={initial?.category ?? 'Engineering'}
            className="clx-pn-select"
          >
            {DEVELOPER_BLOG_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="clx-pn-field">
          <label htmlFor="db-audience">Audience</label>
          <select
            id="db-audience"
            name="audience"
            defaultValue={initial?.audience ?? 'both'}
            className="clx-pn-select"
          >
            <option value="both">Public + Developer Console</option>
            <option value="public">Public Only</option>
            <option value="developer">Developer Console Only</option>
          </select>
        </div>
      </div>

      <div className="clx-pn-field">
        <label htmlFor="db-summary">Summary</label>
        <input
          id="db-summary"
          name="summary"
          required
          defaultValue={initial?.summary ?? ''}
          className="clx-pn-input"
          placeholder="Short one-sentence overview shown on cards."
        />
      </div>

      <div className="clx-pn-field">
        <label htmlFor="db-body">Body</label>
        <textarea
          id="db-body"
          name="body"
          rows={12}
          required
          defaultValue={initial?.body ?? ''}
          className="clx-pn-textarea"
          placeholder="Write the full post here..."
        />
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="db-cover-file">
            Upload Cover Image (JPEG, PNG, WebP, GIF, AVIF — max 5 MB)
          </label>
          <input
            id="db-cover-file"
            name="cover_image_file"
            type="file"
            accept={ACCEPTED_IMAGE_TYPES}
            className="clx-pn-input"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="db-cover">Or Paste Image URL</label>
          <input
            id="db-cover"
            name="cover_image_url"
            type="url"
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
            style={{
              maxWidth: 260,
              borderRadius: 6,
              border: '1px solid #dde3ec',
            }}
          />
        </div>
      )}

      <div className="clx-pn-actions" style={{ marginBottom: 16 }}>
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
        <Link
          href="/admin/developer-blog"
          className="clx-pn-btn clx-pn-btn-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}