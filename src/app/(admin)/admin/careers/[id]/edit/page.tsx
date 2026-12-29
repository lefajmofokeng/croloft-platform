import { notFound } from 'next/navigation';
import { getJobByIdAdmin } from '@/lib/careers';
import { JobBuilderForm } from '../../job-builder-form';
import '@/app/(public)/careers/careers.css';

export const dynamic = 'force-dynamic';

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJobByIdAdmin(id);
  if (!job) notFound();

  return (
    <main className="clx-car-page" style={{ padding: '32px 0 80px' }}>
      <div className="clx-car-container">
        <p className="clx-car-label">Admin CMS</p>
        <h1 style={{ margin: 0 }}>Edit Job Posting</h1>
        <JobBuilderForm initial={job} submitLabel="Save Changes" />
      </div>
    </main>
  );
}