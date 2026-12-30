import { EventsFeed } from '@/components/events/events-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedEvents } from '@/lib/events';
import { parsePageParam } from '@/lib/pagination';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<{
    category?: string;
    status?: string;
    q?: string;
    page?: string;
  }>;
}

export default async function ConsoleEventsPage({ searchParams }: Props) {
  const { category = 'all', status = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedEvents({
    surface: 'console',
    category,
    status,
    q,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const extraParams: Record<string, string | undefined> = {};
  if (category && category !== 'all') extraParams.category = category;
  if (status && status !== 'all') extraParams.status = status;
  if (q.trim()) extraParams.q = q.trim();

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
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/console/events"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}