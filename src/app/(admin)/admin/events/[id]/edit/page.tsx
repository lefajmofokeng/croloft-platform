import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getEventByIdAdmin } from '@/lib/events';
import { updateEventAction } from '../../actions';
import { EventForm } from '../../event-form';
import '@/components/product-news/product-news.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditEventPage({ params }: Props) {
  const { id } = await params;
  const item = await getEventByIdAdmin(id);
  if (!item) notFound();

  const updateAction = updateEventAction.bind(null, item.id);

  return (
    <main className="clx-pn-wrap">
      <Link href="/admin/events" className="clx-pn-back">
        ← Back to Events
      </Link>
      <header className="clx-pn-header">
        <div>
          <p className="clx-pn-eyebrow">Admin CMS</p>
          <h1 className="clx-pn-title">Edit Event</h1>
        </div>
      </header>
      <EventForm
        initial={item}
        action={updateAction}
        submitLabel="Save Changes"
      />
    </main>
  );
}