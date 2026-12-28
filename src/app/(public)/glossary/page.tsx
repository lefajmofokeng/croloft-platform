import { GlossaryDirectory } from '@/components/glossary/glossary-directory';
import { getPublishedGlossaryTerms } from '@/lib/glossary';

export const revalidate = 300;

interface Props {
  searchParams: Promise<{ letter?: string; category?: string; q?: string }>;
}

export default async function PublicGlossaryPage({ searchParams }: Props) {
  const { letter = 'all', category = 'all', q = '' } = await searchParams;
  const terms = await getPublishedGlossaryTerms({
    surface: 'public',
    letter,
    category,
    q,
  });

  return (
    <GlossaryDirectory
      eyebrow="Reference Index"
      title="Glossary"
      subtitle="Clear definitions for software, cloud, AI, security, and business technology terms."
      basePath="/glossary"
      terms={terms}
      letter={letter}
      category={category}
      q={q}
    />
  );
}