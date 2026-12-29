import { getApplicationsAdmin } from '@/lib/careers';
import { ApplicationsConsole } from '@/components/careers/applications-console';

export const dynamic = 'force-dynamic';

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ highlight?: string }>;
}) {
  const { highlight } = await searchParams;
  const apps = await getApplicationsAdmin();
  return <ApplicationsConsole initialApps={apps} highlightId={highlight} />;
}