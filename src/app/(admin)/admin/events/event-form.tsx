import Link from 'next/link';
import { EVENT_CATEGORIES, type EventItem } from '@/lib/events';
import '@/components/product-news/product-news.css';

interface Props {
  initial?: EventItem | null;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

export function EventForm({ initial, action, submitLabel }: Props) {
  return (
    <form action={action} className="clx-pn-form">
      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="ev-title">Event Title</label>
          <input
            id="ev-title"
            name="title"
            required
            defaultValue={initial?.title ?? ''}
            className="clx-pn-input"
            placeholder="e.g. End-of-Year Cloud Migration Promo"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="ev-slug">Slug (optional — auto-generated)</label>
          <input
            id="ev-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            className="clx-pn-input"
            placeholder="eoy-cloud-migration-promo"
          />
        </div>
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="ev-start">Start Date</label>
          <input
            id="ev-start"
            name="start_date"
            type="date"
            required
            defaultValue={initial?.start_date ?? ''}
            className="clx-pn-input"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="ev-end">End Date</label>
          <input
            id="ev-end"
            name="end_date"
            type="date"
            required
            defaultValue={initial?.end_date ?? ''}
            className="clx-pn-input"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="ev-category">Category</label>
          <select
            id="ev-category"
            name="category"
            defaultValue={initial?.category ?? 'Product'}
            className="clx-pn-select"
          >
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="ev-location">Location (optional)</label>
          <input
            id="ev-location"
            name="location"
            defaultValue={initial?.location ?? ''}
            className="clx-pn-input"
            placeholder="e.g. Online or Johannesburg"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="ev-url">Event / RSVP URL (optional)</label>
          <input
            id="ev-url"
            name="event_url"
            defaultValue={initial?.event_url ?? ''}
            className="clx-pn-input"
            placeholder="https://..."
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="ev-audience">Audience</label>
          <select
            id="ev-audience"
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
        <label htmlFor="ev-summary">Summary</label>
        <input
          id="ev-summary"
          name="summary"
          required
          defaultValue={initial?.summary ?? ''}
          className="clx-pn-input"
          placeholder="Short one-sentence overview shown on cards."
        />
      </div>

      <div className="clx-pn-field">
        <label htmlFor="ev-body">Details</label>
        <textarea
          id="ev-body"
          name="body"
          rows={10}
          required
          defaultValue={initial?.body ?? ''}
          className="clx-pn-textarea"
          placeholder="Full event description, terms, schedule..."
        />
      </div>

      <div className="clx-pn-row">
        <div className="clx-pn-field">
          <label htmlFor="ev-cover-file">Upload Cover Image (PNG, JPG, WebP — max 5 MB)</label>
          <input
            id="ev-cover-file"
            name="cover_image_file"
            type="file"
            accept="image/*"
            className="clx-pn-input"
          />
        </div>

        <div className="clx-pn-field">
          <label htmlFor="ev-cover">Or Paste Image URL</label>
          <input
            id="ev-cover"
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
        <Link href="/admin/events" className="clx-pn-btn clx-pn-btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}