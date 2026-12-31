// src/lib/global-search.ts
import { createClient } from '@/lib/supabase/server';

export type SearchResultType =
  | 'Product News'
  | 'Developer Blog'
  | 'Changelog'
  | 'Case Study'
  | 'Page';

export interface SearchResultItem {
  id: string;
  type: SearchResultType;
  title: string;
  excerpt: string;
  category: string;
  href: string;
  imageUrl: string | null;
}

const STATIC_PAGES: SearchResultItem[] = [
  {
    id: 'page-ai',
    type: 'Page',
    title: 'Artificial Intelligence & Automation',
    excerpt: 'Custom AI workflows, LLM integrations, and intelligent automation.',
    category: 'Solutions',
    href: '/ai',
    imageUrl: null,
  },
  {
    id: 'page-web',
    type: 'Page',
    title: 'Web & App Development',
    excerpt: 'Full-stack web applications, mobile apps, and modern APIs.',
    category: 'Solutions',
    href: '/web-applications',
    imageUrl: null,
  },
  {
    id: 'page-it',
    type: 'Page',
    title: 'Managed IT Infrastructure & Support',
    excerpt: 'Helpdesk, cloud infrastructure, cybersecurity, and smart installations.',
    category: 'IT Services',
    href: '/managed-it-services',
    imageUrl: null,
  },
  {
    id: 'page-calc',
    type: 'Page',
    title: 'Enterprise Service Configurator',
    excerpt: 'Configure your architecture and get transparent ZAR pricing.',
    category: 'Pricing',
    href: '/calculator',
    imageUrl: null,
  },
  {
    id: 'page-careers',
    type: 'Page',
    title: 'Careers',
    excerpt: 'Explore verified roles and join the team.',
    category: 'Company',
    href: '/careers',
    imageUrl: null,
  },
];

export function sanitizeSearchQuery(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9\s.\-_]/g, '')
    .slice(0, 100);
}

export async function runGlobalSearch(
  rawQuery: string,
  options?: { limit?: number; type?: string }
): Promise<{ items: SearchResultItem[]; totalCount: number }> {
  const q = sanitizeSearchQuery(rawQuery);
  const limit = Math.min(Math.max(options?.limit ?? 10, 1), 50);

  if (!q) {
    return { items: [], totalCount: 0 };
  }

  const supabase = await createClient();
  const term = `%${q}%`;

  const [blogRes, changelogRes, caseStudyRes] = await Promise.allSettled([
    supabase
      .from('developer_blog_posts')
      .select('id, slug, title, summary, category, cover_image_url')
      .eq('is_published', true)
      .in('audience', ['public', 'both'])
      .or(`title.ilike.${term},summary.ilike.${term},category.ilike.${term}`)
      .order('published_at', { ascending: false })
      .limit(12),
    supabase
      .from('changelog_entries')
      .select('id, slug, title, excerpt, category, version_tag')
      .eq('is_published', true)
      .in('audience', ['public', 'both'])
      .or(`title.ilike.${term},excerpt.ilike.${term},version_tag.ilike.${term}`)
      .order('release_date', { ascending: false })
      .limit(12),
    supabase
      .from('case_studies')
      .select('id, slug, title, summary, category, cover_image_url')
      .eq('is_published', true)
      .in('audience', ['public', 'both'])
      .or(`title.ilike.${term},summary.ilike.${term},category.ilike.${term}`)
      .order('published_at', { ascending: false })
      .limit(12),
  ]);

  const combined: SearchResultItem[] = [];

  if (blogRes.status === 'fulfilled' && blogRes.value.data) {
    for (const row of blogRes.value.data) {
      combined.push({
        id: `blog-${row.id}`,
        type: 'Developer Blog',
        title: row.title,
        excerpt: row.summary ?? '',
        category: row.category ?? 'Engineering',
        href: `/developer-blog/${row.slug}`,
        imageUrl: row.cover_image_url ?? null,
      });
    }
  }

  if (changelogRes.status === 'fulfilled' && changelogRes.value.data) {
    for (const row of changelogRes.value.data) {
      combined.push({
        id: `cl-${row.id}`,
        type: 'Changelog',
        title: `${row.title} (${row.version_tag})`,
        excerpt: row.excerpt ?? '',
        category: row.category ?? 'Release',
        href: `/changelog?q=${encodeURIComponent(row.version_tag)}`,
        imageUrl: null,
      });
    }
  }

  if (caseStudyRes.status === 'fulfilled' && caseStudyRes.value.data) {
    for (const row of caseStudyRes.value.data) {
      combined.push({
        id: `cs-${row.id}`,
        type: 'Case Study',
        title: row.title,
        excerpt: row.summary ?? '',
        category: row.category ?? 'Case Study',
        href: `/case-studies/${row.slug}`,
        imageUrl: row.cover_image_url ?? null,
      });
    }
  }

  const lower = q.toLowerCase();
  for (const page of STATIC_PAGES) {
    if (
      page.title.toLowerCase().includes(lower) ||
      page.excerpt.toLowerCase().includes(lower) ||
      page.category.toLowerCase().includes(lower)
    ) {
      combined.push(page);
    }
  }

  const filtered =
    options?.type && options.type !== 'all'
      ? combined.filter((item) => item.type === options.type)
      : combined;

  return {
    items: filtered.slice(0, limit),
    totalCount: filtered.length,
  };
}