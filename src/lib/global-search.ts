import { createClient } from '@/lib/supabase/server';

export type SearchResultType =
  | 'Product News'
  | 'Case Study'
  | 'Research Paper'
  | 'Article'
  | 'Changelog'
  | 'Careers'
  | 'Pricing Calculator'
  | 'Security'
  | 'Page';

export interface SearchResultItem {
  id: string;
  type: SearchResultType;
  title: string;
  excerpt: string;
  category: string;
  href: string;
  imageUrl: string | null;
  showImage: boolean;
}

const IMAGE_ENABLED_TYPES = new Set<SearchResultType>([
  'Product News',
  'Case Study',
  'Research Paper',
  'Article',
]);

const STATIC_ITEMS: SearchResultItem[] = [
  {
    id: 'util-careers',
    type: 'Careers',
    title: 'Careers & Open Roles',
    excerpt: 'Verified engineering, design, and operations openings across Croloft.',
    category: 'Company',
    href: '/careers',
    imageUrl: null,
    showImage: false,
  },
  {
    id: 'util-calculator',
    type: 'Pricing Calculator',
    title: 'Enterprise Service Configurator',
    excerpt: 'Estimate scopes, retainers, and ZAR project pricing in real time.',
    category: 'Pricing',
    href: '/calculator',
    imageUrl: null,
    showImage: false,
  },
  {
    id: 'util-security',
    type: 'Security',
    title: 'Security & Threat Shield',
    excerpt: 'Access controls, hardening practices, and platform safeguards.',
    category: 'Trust',
    href: '/cybersecurity',
    imageUrl: null,
    showImage: false,
  },
  {
    id: 'page-ai',
    type: 'Page',
    title: 'Artificial Intelligence & Automation',
    excerpt: 'Custom AI workflows, model integrations, and operational automation.',
    category: 'Solutions',
    href: '/ai',
    imageUrl: null,
    showImage: false,
  },
  {
    id: 'page-cloud',
    type: 'Page',
    title: 'Cloud Infrastructure Nodes',
    excerpt: 'Managed deployment topologies, observability, and uptime SLAs.',
    category: 'Infrastructure',
    href: '/cloud-infrastructure',
    imageUrl: null,
    showImage: false,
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

  const [blogRes, changelogRes, caseStudyRes, newsRes] =
    await Promise.allSettled([
      supabase
        .from('developer_blog_posts')
        .select('id, slug, title, summary, category, cover_image_url')
        .eq('is_published', true)
        .in('audience', ['public', 'both'])
        .or(`title.ilike.${term},summary.ilike.${term},category.ilike.${term}`)
        .order('published_at', { ascending: false })
        .limit(10),
      supabase
        .from('changelog_entries')
        .select('id, slug, title, excerpt, category, version_tag')
        .eq('is_published', true)
        .in('audience', ['public', 'both'])
        .or(
          `title.ilike.${term},excerpt.ilike.${term},version_tag.ilike.${term}`
        )
        .order('release_date', { ascending: false })
        .limit(10),
      supabase
        .from('case_studies')
        .select('id, slug, title, summary, category, cover_image_url')
        .eq('is_published', true)
        .in('audience', ['public', 'both'])
        .or(`title.ilike.${term},summary.ilike.${term},category.ilike.${term}`)
        .order('published_at', { ascending: false })
        .limit(10),
      supabase
        .from('product_news')
        .select('id, slug, title, excerpt, category, cover_image_url')
        .eq('is_published', true)
        .in('audience', ['public', 'both'])
        .or(`title.ilike.${term},excerpt.ilike.${term},category.ilike.${term}`)
        .order('published_at', { ascending: false })
        .limit(10),
    ]);

  const combined: SearchResultItem[] = [];

  if (blogRes.status === 'fulfilled' && blogRes.value.data) {
    for (const row of blogRes.value.data) {
      const imageUrl = row.cover_image_url ?? null;
      combined.push({
        id: `article-${row.id}`,
        type: 'Article',
        title: row.title,
        excerpt: row.summary ?? '',
        category: row.category ?? 'Engineering',
        href: `/developer-blog/${row.slug}`,
        imageUrl,
        showImage: IMAGE_ENABLED_TYPES.has('Article') && Boolean(imageUrl),
      });
    }
  }

  if (newsRes.status === 'fulfilled' && newsRes.value.data) {
    for (const row of newsRes.value.data) {
      const imageUrl = row.cover_image_url ?? null;
      combined.push({
        id: `news-${row.id}`,
        type: 'Product News',
        title: row.title,
        excerpt: row.excerpt ?? '',
        category: row.category ?? 'News',
        href: `/company-news/${row.slug}`,
        imageUrl,
        showImage: IMAGE_ENABLED_TYPES.has('Product News') && Boolean(imageUrl),
      });
    }
  }

  if (caseStudyRes.status === 'fulfilled' && caseStudyRes.value.data) {
    for (const row of caseStudyRes.value.data) {
      const imageUrl = row.cover_image_url ?? null;
      combined.push({
        id: `cs-${row.id}`,
        type: 'Case Study',
        title: row.title,
        excerpt: row.summary ?? '',
        category: row.category ?? 'Case Study',
        href: `/case-studies/${row.slug}`,
        imageUrl,
        showImage: IMAGE_ENABLED_TYPES.has('Case Study') && Boolean(imageUrl),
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
        showImage: false,
      });
    }
  }

  const lower = q.toLowerCase();
  for (const item of STATIC_ITEMS) {
    if (
      item.title.toLowerCase().includes(lower) ||
      item.excerpt.toLowerCase().includes(lower) ||
      item.type.toLowerCase().includes(lower) ||
      item.category.toLowerCase().includes(lower)
    ) {
      combined.push(item);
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