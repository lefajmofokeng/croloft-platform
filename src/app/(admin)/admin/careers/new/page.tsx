import { JobBuilderForm } from '../job-builder-form';
import '@/app/(public)/careers/careers.css';

export default function NewJobPage() {
  return (
    <main className="clx-car-page" style={{ padding: '32px 0 80px' }}>
      <div className="clx-car-container">
        <p className="clx-car-label">Admin CMS</p>
        <h1 style={{ margin: 0 }}>New Job Posting</h1>
        <JobBuilderForm submitLabel="Create Job" />
      </div>
    </main>
  );
}