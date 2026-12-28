import { EventsFeed } from '@/components/events/events-feed';
import { getPublishedEvents } from '@/lib/events';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; status?: string; q?: string }>;
}

export default async function ConsoleEventsPage({ searchParams }: Props) {
  const { category = 'all', status = 'all', q = '' } = await searchParams;
  const items = await getPublishedEvents({
    surface: 'console',
    category,
    status,
    q,
  });

  return (
    <EventsFeed
      eyebrow="Client Calendar"
      title="Events"
      subtitle="Upcoming launches, active promotions, and sessions for Croloft clients."
      basePath="/console/events"
      items={items}
      category={category}
      status={status}
      q={q}
    />
  );
}