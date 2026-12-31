import Link from 'next/link';
import { getPublishedChangelogEntries } from '@/lib/changelog';
import {
  getDeveloperEventStatus,
  getPublishedDeveloperEvents,
} from '@/lib/developer-events';

export const dynamic = 'force-dynamic';

export default async function DevelopersDashboardPage() {
  const [changelog, developerEvents] = await Promise.all([
    getPublishedChangelogEntries({
      surface: 'developer',
      offset: 0,
      limit: 1,
    }),
    getPublishedDeveloperEvents({ page: 1, pageSize: 100 }),
  ]);

  const activeEvents = developerEvents.items.filter(
    (e) => getDeveloperEventStatus(e.start_date, e.end_date) !== 'ended'
  ).length;
  const latestVersion = changelog.items[0]?.version_tag ?? '—';

  return (
    <main>
      <h1 style={{ margin: 0, fontSize: 28 }}>Developer Dashboard</h1>
      <p style={{ margin: '6px 0 0', color: '#556075' }}>
        Developer-scoped release notes and technical events using your client account.
      </p>

      <section className="clx-dev-kpis" aria-label="Developer metrics">
        <div className="clx-dev-kpi">
          <div className="clx-dev-kpi-label">Latest Release</div>
          <div className="clx-dev-kpi-value">{latestVersion}</div>
        </div>
        <div className="clx-dev-kpi">
          <div className="clx-dev-kpi-label">Changelog Entries</div>
          <div className="clx-dev-kpi-value">{changelog.totalCount}</div>
        </div>
        <div className="clx-dev-kpi">
          <div className="clx-dev-kpi-label">Active / Upcoming Events</div>
          <div className="clx-dev-kpi-value">{activeEvents}</div>
        </div>
      </section>

      <section className="clx-dev-grid">
        <div className="clx-dev-panel">
          <h2>Changelog</h2>
          <p>Expandable release notes, breaking changes, fixes, and impact summaries.</p>
          <Link href="/developers/changelog" className="clx-dev-cta">
            Open Changelog
          </Link>
        </div>
        <div className="clx-dev-panel">
          <h2>Events</h2>
          <p>Developer workshops, API launches, and live sessions with auto status.</p>
          <Link href="/developers/events" className="clx-dev-cta">
            Open Events
          </Link>
        </div>
      </section>
    </main>
  );
}