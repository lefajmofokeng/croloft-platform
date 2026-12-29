// src/app/(admin)/admin/careers/page.tsx
import Link from 'next/link';
import { getAllJobsAdmin } from '@/lib/careers';
import { deleteJobAction } from './actions';
import '@/app/(public)/careers/careers.css';

export const dynamic = 'force-dynamic';

export default async function AdminCareersPage() {
  const jobs = await getAllJobsAdmin();
  return (
    <main className="clx-car-page" style={{ padding: '32px 0 80px' }}>
      <div className="clx-car-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <p className="clx-car-label">Admin CMS</p>
            <h1 style={{ margin: 0 }}>Careers</h1>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link href="/admin/careers/applications" className="clx-car-btn clx-car-btn-secondary">
              Applications
            </Link>
            <Link href="/admin/careers/new" className="clx-car-btn">
              + New Job
            </Link>
          </div>
        </div>

        <div className="clx-car-table-wrap">
          <table className="clx-car-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Department</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td>{job.title}</td>
                  <td>{job.department}</td>
                  <td>{job.location}</td>
                  <td>{job.is_published ? 'Published' : 'Draft'}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <Link href={`/admin/careers/${job.id}/edit`} className="clx-car-btn clx-car-btn-secondary">
                      Edit
                    </Link>
                    <form action={deleteJobAction.bind(null, job.id)}>
                      <button type="submit" className="clx-car-btn clx-car-btn-danger">
                        Delete
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}