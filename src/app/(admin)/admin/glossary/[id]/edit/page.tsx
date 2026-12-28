import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getGlossaryTermByIdAdmin } from '@/lib/glossary';
import { updateGlossaryTermAction } from '../../actions';
import { GlossaryForm } from '../../glossary-form';
import '@/app/(public)/glossary/glossary.css';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditGlossaryTermPage({ params }: Props) {
  const { id } = await params;
  const item = await getGlossaryTermByIdAdmin(id);
  if (!item) notFound();

  const updateAction = updateGlossaryTermAction.bind(null, item.id);

  return (
    <main className="clx-gl-wrap">
      <Link href="/admin/glossary" className="clx-gl-back">
        ← Back to Glossary
      </Link>
      <header className="clx-gl-header">
        <div>
          <p className="clx-gl-eyebrow">Admin CMS</p>
          <h1 className="clx-gl-title">Edit Glossary Term</h1>
        </div>
      </header>
      <GlossaryForm
        initial={item}
        action={updateAction}
        submitLabel="Save Changes"
      />
    </main>
  );
}