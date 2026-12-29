import type { Metadata } from 'next';
import { getPublishedCapabilities } from '@/lib/capabilities';
import { CapabilityList } from '@/components/capabilities/capability-list';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Capabilities | Croloft',
  description: 'Explore what Croloft can build—from AI autofills to custom APIs.',
};

export default async function PublicCapabilitiesPage() {
  const items = await getPublishedCapabilities('public');
  return (
    <CapabilityList
      eyebrow="Croloft Capabilities"
      title="What We Can Build"
      subtitle="Select a capability to read how we deliver it, who it is for, and answers to common questions."
      basePath="/capabilities"
      items={items}
    />
  );
}