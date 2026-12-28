import { GlossaryDirectory } from '@/components/glossary/glossary-directory';
import { getPublishedGlossaryTerms } from '@/lib/glossary';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ letter?: string; category?: string; q?: string }>;
}

export default async function ConsoleGlossaryPage({ searchParams }: Props) {
  const { letter = 'all', category = 'all', q = '' } = await searchParams;
  const terms = await getPublishedGlossaryTerms({
    surface: 'console',
    letter,
    category,
    q,
  });

  return (
    <GlossaryDirectory
      eyebrow="Client Reference"
      title="Glossary"
      subtitle="Look up technical and operational terms used across your Croloft console and reports."
      basePath="/console/glossary"
      terms={terms}
      letter={letter}
      category={category}
      q={q}
    />
  );
}