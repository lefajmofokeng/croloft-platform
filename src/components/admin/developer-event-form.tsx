import Link from 'next/link';
import {
  DEVELOPER_EVENT_CATEGORIES,
  type DeveloperEventItem,
} from '@/lib/developer-events';
import '@/components/product-news/product-news.css';

interface Props {
  initialData?: DeveloperEventItem | null;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

export function DeveloperEventForm({
  initialData,
  action,
  submitLabel,
}: Props) {
  return (
    <form
      action={action}
      style={{
        display: 'grid',
        gap: 16,
        maxWidth: 760,
        marginTop: 20,
      }}
    >
      <label style={{ display: 'grid', gap: 6 }}>
        <span>Title</span>
        <input
          type="text"
          name="title"
          required
          defaultValue={initialData?.title ?? ''}
          className="clx-pn-input"
        />
      </label>

      <label style={{ display: 'grid', gap: 6 }}>
        <span>Slug (optional — auto-generated from title)</span>
        <input
          type="text"
          name="slug"
          defaultValue={initialData?.slug ?? ''}
          placeholder="graphql-webhooks-workshop"
          className="clx-pn-input"
        />
      </label>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 12,
        }}
      >
        <label style={{ display: 'grid', gap: 6 }}>
          <span>Category</span>
          <select
            name="category"
            defaultValue={
              initialData?.category ?? DEVELOPER_EVENT_CATEGORIES[0]
            }
            className="clx-pn-select"
          >
            {DEVELOPER_EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: 'grid', gap: 6 }}>
          <span>Location</span>
          <input
            type="text"
            name="location"
            defaultValue={initialData?.location ?? ''}
            placeholder="Online / Johannesburg"
            className="clx-pn-input"
          />
        </label>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 12,
        }}
      >
        <label style={{ display: 'grid', gap: 6 }}>
          <span>Start Date</span>
          <input
            type="date"
            name="start_date"
            required
            defaultValue={initialData?.start_date ?? ''}
            className="clx-pn-input"
          />
        </label>

        <label style={{ display: 'grid', gap: 6 }}>
          <span>End Date</span>
          <input
            type="date"
            name="end_date"
            required
            defaultValue={initialData?.end_date ?? ''}
            className="clx-pn-input"
          />
        </label>
      </div>

      <label style={{ display: 'grid', gap: 6 }}>
        <span>Event / Registration URL</span>
        <input
          type="url"
          name="event_url"
          defaultValue={initialData?.event_url ?? ''}
          placeholder="https://..."
          className="clx-pn-input"
        />
      </label>

      <label style={{ display: 'grid', gap: 6 }}>
        <span>Cover Image URL</span>
        <input
          type="url"
          name="cover_image_url"
          defaultValue={initialData?.cover_image_url ?? ''}
          placeholder="https://..."
          className="clx-pn-input"
        />
      </label>

      <label style={{ display: 'grid', gap: 6 }}>
        <span>Summary</span>
        <textarea
          name="summary"
          rows={3}
          required
          defaultValue={initialData?.summary ?? ''}
          className="clx-pn-input"
        />
      </label>

      <label style={{ display: 'grid', gap: 6 }}>
        <span>Body</span>
        <textarea
          name="body"
          rows={10}
          required
          defaultValue={initialData?.body ?? ''}
          className="clx-pn-input"
        />
      </label>

      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="checkbox"
            name="is_featured"
            defaultChecked={initialData?.is_featured ?? false}
          />
          <span>Featured highlight</span>
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="checkbox"
            name="is_published"
            defaultChecked={initialData?.is_published ?? false}
          />
          <span>Published</span>
        </label>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button type="submit" className="clx-pn-btn">
          {submitLabel}
        </button>
        <Link href="/admin/developers/events" className="clx-pn-back">
          Cancel
        </Link>
      </div>
    </form>
  );
}