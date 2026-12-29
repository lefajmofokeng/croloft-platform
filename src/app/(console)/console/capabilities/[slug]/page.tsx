import { notFound } from 'next/navigation';
import { getPublishedCapabilityBySlug } from '@/lib/capabilities';
import { CapabilityDetail } from '@/components/capabilities/capability-detail';

export const dynamic = 'force-dynamic';

export default async function ClientCapabilityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getPublishedCapabilityBySlug(slug, 'console');
  if (!item) notFound();

  return (
    <CapabilityDetail
      backHref="/console/capabilities"
      backLabel="Back to Capabilities"
      item={item}
    />
  );
}