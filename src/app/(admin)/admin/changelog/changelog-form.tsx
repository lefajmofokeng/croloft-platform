'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CHANGELOG_CATEGORIES,
  type ChangelogEntry,
} from '@/lib/changelog-shared';
import '@/app/(public)/changelog/changelog.css';

interface Props {
  initial?: ChangelogEntry | null;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

const SECTION_DEFS = [
  {
    key: 'new_features',
    label: 'New Features',
    placeholder: '- Added multi-console release notes\n- Added CSV export',
  },
  {
    key: 'improvements',
    label: 'Improvements',
    placeholder: '- Faster Supabase query indexes\n- Cleaner mobile spacing',
  },
  {
    key: 'bug_fixes',
    label: 'Bug Fixes',
    placeholder: '- Fixed duplicate slug validation on drafts',
  },
  {
    key: 'whats_new',
    label: "What's New",
    placeholder: 'High-level summary of what shipped in this version.',
  },
  {
    key: 'what_changed',
    label: 'What Changed',
    placeholder: 'Any modified behavior, routes, or defaults.',
  },
  {
    key: 'who_it_affected',
    label: 'Who It Affected',
    placeholder: 'e.g. All client console users and API integrations.',
  },
  {
    key: 'why_it_matters',
    label: 'Why It Matters',
    placeholder: 'Business or reliability impact of this release.',
  },
] as const;

type SectionKey = (typeof SECTION_DEFS)[number]['key'];

export function ChangelogForm({ initial, action, submitLabel }: Props) {
  const [enabledSections, setEnabledSections] = useState<Record<SectionKey, boolean>>(() => ({
    new_features: Boolean(initial?.new_features),
    improvements: Boolean(initial?.improvements),
    bug_fixes: Boolean(initial?.bug_fixes),
    whats_new: Boolean(initial?.whats_new),
    what_changed: Boolean(initial?.what_changed),
    who_it_affected: Boolean(initial?.who_it_affected),
    why_it_matters: Boolean(initial?.why_it_matters),
  }));

  const [clearedSections, setClearedSections] = useState<Record<SectionKey, boolean>>({
    new_features: false,
    improvements: false,
    bug_fixes: false,
    whats_new: false,
    what_changed: false,
    who_it_affected: false,
    why_it_matters: false,
  });

  function toggleSection(key: SectionKey) {
  setEnabledSections((prev) => {
    const nextEnabled = !prev[key];
      if (!nextEnabled && initial?.[key]) {
        setClearedSections((cleared) => ({ ...cleared, [key]: true }));
      } else if (nextEnabled) {
        setClearedSections((cleared) => ({ ...cleared, [key]: false }));
      }
      return { ...prev, [key]: nextEnabled };
    });
  }

  return (
    <form action={action} className="clx-cl-form">
      <div className="clx-cl-row-form">
        <div className="clx-cl-field">
          <label htmlFor="cl-title">Title</label>
          <input
            id="cl-title"
            name="title"
            required
            defaultValue={initial?.title ?? ''}
            className="clx-cl-input"
            placeholder="e.g. Platform Core Release"
          />
        </div>

        <div className="clx-cl-field">
          <label htmlFor="cl-version">Version</label>
          <input
            id="cl-version"
            name="version_tag"
            required
            defaultValue={initial?.version_tag ?? ''}
            className="clx-cl-input"
            placeholder="v2.5.0"
          />
        </div>

        <div className="clx-cl-field">
          <label htmlFor="cl-date">Release Date</label>
          <input
            id="cl-date"
            name="release_date"
            type="date"
            required
            defaultValue={
              initial?.release_date ?? new Date().toISOString().slice(0, 10)
            }
            className="clx-cl-input"
          />
        </div>
      </div>

      <div className="clx-cl-row-form">
        <div className="clx-cl-field">
          <label htmlFor="cl-slug">Slug (optional — auto-generated)</label>
          <input
            id="cl-slug"
            name="slug"
            defaultValue={initial?.slug ?? ''}
            className="clx-cl-input"
            placeholder="platform-core-release"
          />
        </div>

        <div className="clx-cl-field">
          <label htmlFor="cl-category">Category</label>
          <select
            id="cl-category"
            name="category"
            defaultValue={initial?.category ?? 'Release'}
            className="clx-cl-select"
          >
            {CHANGELOG_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="clx-cl-field">
          <label htmlFor="cl-audience">Audience</label>
          <select
            id="cl-audience"
            name="audience"
            defaultValue={initial?.audience ?? 'both'}
            className="clx-cl-select"
          >
            <option value="both">Public + Client Console</option>
            <option value="public">Public Only</option>
            <option value="console">Client Console Only</option>
            <option value="developer">Developer Console Only</option>
          </select>
        </div>
      </div>

      <div className="clx-cl-field">
        <label htmlFor="cl-excerpt">Excerpt / Brief Description</label>
        <input
          id="cl-excerpt"
          name="excerpt"
          required
          defaultValue={initial?.excerpt ?? ''}
          className="clx-cl-input"
          placeholder="Short summary shown under the title before expanding."
        />
      </div>

      <div className="clx-cl-selector-box">
        <p className="clx-cl-selector-title">Choose detail sections to include</p>
        <div className="clx-cl-chips">
          {SECTION_DEFS.map((sec) => (
            <label key={sec.key} className="clx-cl-checkbox">
              <input
                type="checkbox"
                checked={enabledSections[sec.key]}
                onChange={() => toggleSection(sec.key)}
              />
              {sec.label}
            </label>
          ))}
        </div>
      </div>

      {SECTION_DEFS.map((sec) =>
        enabledSections[sec.key] ? (
          <div key={sec.key} className="clx-cl-field">
            <label htmlFor={`cl-${sec.key}`}>{sec.label}</label>
            <textarea
              id={`cl-${sec.key}`}
              name={sec.key}
              rows={4}
              defaultValue={initial?.[sec.key] ?? ''}
              className="clx-cl-textarea"
              placeholder={sec.placeholder}
            />
          </div>
        ) : clearedSections[sec.key] ? (
              <input key={sec.key} type="hidden" name={sec.key} value="" />
            ) : initial?.[sec.key] ? (
              <input
                key={sec.key}
                type="hidden"
                name={sec.key}
                value={initial[sec.key] ?? ''}
              />
            ) : null
      )}

      <label className="clx-cl-checkbox">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={initial?.is_published ?? false}
        />
        Published
      </label>

      <div className="clx-cl-actions">
        <button type="submit" className="clx-cl-btn">
          {submitLabel}
        </button>
        <Link href="/admin/changelog" className="clx-cl-btn clx-cl-btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}