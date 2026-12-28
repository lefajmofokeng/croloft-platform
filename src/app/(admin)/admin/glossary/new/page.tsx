import Link from 'next/link';
import { createGlossaryTermAction } from '../actions';
import { GlossaryForm } from '../glossary-form';
import '@/app/(public)/glossary/glossary.css';

export default function NewGlossaryTermPage() {
  return (
    <main className="clx-gl-wrap">
      <Link href="/admin/glossary" className="clx-gl-back">
        ← Back to Glossary
      </Link>
      <header className="clx-gl-header">
        <div>
          <p className="clx-gl-eyebrow">Admin CMS</p>
          <h1 className="clx-gl-title">New Glossary Term</h1>
        </div>
      </header>
      <GlossaryForm
        action={createGlossaryTermAction}
        submitLabel="Create Term"
      />
    </main>
  );
}