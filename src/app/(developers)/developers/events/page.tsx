import { DeveloperEventsFeed } from '@/components/developers/developer-events-feed';
import { Pagination } from '@/components/pagination/pagination';
import { getPublishedDeveloperEvents } from '@/lib/developer-events';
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

export default async function DeveloperEventsPage({ searchParams }: Props) {
  const { category = 'all', status = 'all', q = '', page } = await searchParams;
  const currentPage = parsePageParam(page);

  const { items, totalCount } = await getPublishedDeveloperEvents({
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
    <DeveloperEventsFeed
      eyebrow="Developer Console"
      title="Events"
      subtitle="Hackathons, API briefings, and technical launches."
      basePath="/developers/events"
      items={items}
      category={category}
      status={status}
      q={q}
      currentPage={currentPage}
      pagination={
        <Pagination
          basePath="/developers/events"
          currentPage={currentPage}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          extraParams={extraParams}
        />
      }
    />
  );
}