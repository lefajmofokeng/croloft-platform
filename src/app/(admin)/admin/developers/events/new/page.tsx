import Link from 'next/link';
import { createDeveloperEvent } from '../actions';
import { DeveloperEventForm } from '@/components/admin/developer-event-form';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

export default function NewDeveloperEventPage() {
  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/developers/events" className="clx-pn-back">
        ← Back to Developer Events
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin Console</p>
          <h1 className="clx-pn-title">New Developer Event</h1>
        </div>
      </header>
      <DeveloperEventForm
        action={createDeveloperEvent}
        submitLabel="Create Event"
      />
    </main>
  );
}