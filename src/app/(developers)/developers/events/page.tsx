import { EventsFeed } from '@/components/events/events-feed';
import { getPublishedEvents } from '@/lib/events';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ category?: string; status?: string; q?: string }>;
}

export default async function DeveloperEventsPage({ searchParams }: Props) {
  const { category = 'all', status = 'all', q = '' } = await searchParams;
  const items = await getPublishedEvents({
    surface: 'developer',
    category,
    status,
    q,
  });

  return (
    <EventsFeed
      eyebrow="Developer Console"
      title="Events"
      subtitle="Hackathons, API briefings, and technical launches."
      basePath="/developers/events"
      items={items}
      category={category}
      status={status}
      q={q}
    />
  );
}