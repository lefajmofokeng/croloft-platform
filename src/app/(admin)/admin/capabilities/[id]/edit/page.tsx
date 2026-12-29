import { notFound } from 'next/navigation';
import { getCapabilityByIdAdmin } from '@/lib/capabilities';
import { CapabilityForm } from '../../capability-form';
import '@/app/(public)/careers/careers.css';

export const dynamic = 'force-dynamic';

export default async function EditCapabilityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getCapabilityByIdAdmin(id);
  if (!item) notFound();

  return (
    <main className="clx-car-page" style={{ padding: '32px 0 80px' }}>
      <div className="clx-car-container">
        <p className="clx-car-label">Admin CMS</p>
        <h1 style={{ margin: 0 }}>Edit Capability</h1>
        <CapabilityForm initial={item} submitLabel="Save Changes" />
      </div>
    </main>
  );
}