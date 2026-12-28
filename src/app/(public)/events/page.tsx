import { EventsFeed } from '@/components/events/events-feed';
import { getPublishedEvents } from '@/lib/events';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; status?: string; q?: string }>;
}

export default async function PublicEventsPage({ searchParams }: Props) {
  const { category = 'all', status = 'all', q = '' } = await searchParams;
  const items = await getPublishedEvents({
    surface: 'public',
    category,
    status,
    q,
  });

  return (
    <EventsFeed
      eyebrow="Calendar & Promotions"
      title="Events"
      subtitle="Product launches, live promotions, webinars, and community events from Croloft."
      basePath="/events"
      items={items}
      category={category}
      status={status}
      q={q}
    />
  );
}