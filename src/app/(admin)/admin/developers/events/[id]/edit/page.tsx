import Link from 'next/link';
import { notFound } from 'next/navigation';
import { updateDeveloperEvent } from '../../actions';
import { DeveloperEventForm } from '@/components/admin/developer-event-form';
import { getDeveloperEventByIdAdmin } from '@/lib/developer-events';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditDeveloperEventPage({ params }: Props) {
  const { id } = await params;
  const eventItem = await getDeveloperEventByIdAdmin(id);
  if (!eventItem) notFound();

  const updateAction = updateDeveloperEvent.bind(null, eventItem.id);

  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/developers/events" className="clx-pn-back">
        ← Back to Developer Events
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin Console</p>
          <h1 className="clx-pn-title">Edit Developer Event</h1>
        </div>
      </header>
      <DeveloperEventForm
        initialData={eventItem}
        action={updateAction}
        submitLabel="Save Changes"
      />
    </main>
  );
}