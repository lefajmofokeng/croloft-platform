import Link from 'next/link';
import { createEventAction } from '../actions';
import { EventForm } from '../event-form';
import '@/components/product-news/product-news.css';

export default function NewEventPage() {
  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/events" className="clx-pn-back">
        ← Back to Events
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">New Event</h1>
        </div>
      </header>
      <EventForm action={createEventAction} submitLabel="Create Event" />
    </main>
  );
}