import { getPublishedCapabilities } from '@/lib/capabilities';
import { CapabilityList } from '@/components/capabilities/capability-list';

export const dynamic = 'force-dynamic';

export default async function ClientCapabilitiesPage() {
  const items = await getPublishedCapabilities('console');
  return (
    <CapabilityList
      eyebrow="Client Console"
      title="Capabilities"
      subtitle="Systems, automations, and integrations available for your workspace."
      basePath="/console/capabilities"
      items={items}
    />
  );
}