import { CapabilityForm } from '../capability-form';
import '@/app/(public)/careers/careers.css';

export default function NewCapabilityPage() {
  return (
    <main className="clx-car-page" style={{ padding: '32px 0 80px' }}>
      <div className="clx-car-container">
        <p className="clx-car-label">Admin CMS</p>
        <h1 style={{ margin: 0 }}>New Capability</h1>
        <CapabilityForm submitLabel="Create Capability" />
      </div>
    </main>
  );
}