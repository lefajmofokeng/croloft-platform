// src/app/(admin)/admin/careers/applications/page.tsx
import Link from 'next/link';
import { getApplicationsAdmin } from '@/lib/careers';
import '@/app/(public)/careers/careers.css';

export const dynamic = 'force-dynamic';

export default async function AdminApplicationsPage() {
  const apps = await getApplicationsAdmin();
  return (
    <main className="clx-car-page" style={{ padding: '32px 0 80px' }}>
      <div className="clx-car-container">
        <Link href="/admin/careers" className="clx-car-btn clx-car-btn-secondary">
          ← Back to Careers
        </Link>
        <h1 style={{ marginTop: 16 }}>Applications ({apps.length})</h1>
        <div className="clx-car-table-wrap">
          <table className="clx-car-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Role</th>
                <th>Email</th>
                <th>Status</th>
                <th>Files</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((app) => (
                <tr key={app.id}>
                  <td>{app.applicant_name}</td>
                  <td>{app.job_title}</td>
                  <td>{app.applicant_email}</td>
                  <td>{app.status}</td>
                  <td>{app.uploaded_files.map((f) => f.name).join(', ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}