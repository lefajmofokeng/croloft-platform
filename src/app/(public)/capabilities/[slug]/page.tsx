import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPublishedCapabilityBySlug } from '@/lib/capabilities';
import { CapabilityDetail } from '@/components/capabilities/capability-detail';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedCapabilityBySlug(slug, 'public');
  if (!item) return { title: 'Capability Not Found | Croloft' };
  return {
    title: `${item.title} | Croloft Capabilities`,
    description: item.short_description,
  };
}

export default async function PublicCapabilityDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getPublishedCapabilityBySlug(slug, 'public');
  if (!item) notFound();

  return (
    <CapabilityDetail
      backHref="/capabilities"
      backLabel="Back to Capabilities"
      item={item}
    />
  );
}