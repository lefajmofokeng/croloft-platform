import { getPublishedCapabilities } from '@/lib/capabilities';
import { CapabilityList } from '@/components/capabilities/capability-list';

export const dynamic = 'force-dynamic';

export default async function DeveloperCapabilitiesPage() {
  const items = await getPublishedCapabilities('developer');
  return (
    <CapabilityList
      eyebrow="Developer Console"
      title="Capabilities"
      subtitle="APIs, autofill pipelines, webhooks, and technical capabilities."
      basePath="/developers/capabilities"
      items={items}
    />
  );
}