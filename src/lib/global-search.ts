// src/lib/global-search.ts
import { createClient } from '@/lib/supabase/server';

export interface SearchResultItem {
  id: string;
  type: string;
  title: string;
  excerpt?: string | null;
  category?: string | null;
  href: string;
  imageUrl?: string | null;
  showImage?: boolean;
  publishedAt?: string | null;
}

export interface StaticSearchPage {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  href: string;
  keywords?: string[];
  type?: string;
}

export interface GlobalSearchOptions {
  limit?: number;
  type?: string;
}

export interface GlobalSearchResult {
  items: SearchResultItem[];
  totalCount: number;
}

/**
 * PLAIN / STATIC PAGES (NO THUMBNAILS)
 */
export const STATIC_SEARCH_PAGES: StaticSearchPage[] = [
  {
    id: 'page-about',
    title: 'About Croloft',
    excerpt: 'Company overview, engineering standards, and platform direction.',
    category: 'Company',
    href: '/about',
    keywords: ['about', 'company', 'mission', 'who we are'],
  },
  {
    id: 'page-contact',
    title: 'Contact Us',
    excerpt: 'Reach the Croloft team for general inquiries, support, or partnerships.',
    category: 'Contact',
    href: '/contact',
    keywords: ['contact', 'support', 'email', 'reach out'],
  },
  {
    id: 'page-pricing',
    title: 'Pricing Calculator',
    excerpt: 'Configure architecture options and estimate project pricing.',
    category: 'Pricing',
    href: '/calculator',
    keywords: ['pricing', 'calculator', 'estimate', 'configurator'],
  },
  // [PLACEHOLDER: ADD MORE PLAIN PAGES HERE - NO THUMBNAILS]
];

export function matchStaticPages(query: string): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  return STATIC_SEARCH_PAGES.filter((page) => {
    const haystack = [
      page.title,
      page.excerpt,
      page.category,
      ...(page.keywords ?? []),
    ]
      .join(' ')
      .toLowerCase();
  
    return haystack.includes(q);
  }).map((page) => ({
    id: page.id,
    type: page.type ?? 'Page',
    title: page.title,
    excerpt: page.excerpt,
    category: page.category,
    href: page.href,
    imageUrl: null,
    showImage: false,
    publishedAt: null,
  }));
}

function escapeIlike(input: string): string {
  return input.replace(/[%_]/g, '\\$&');
}

export async function runGlobalSearch(
  rawQuery: string,
  options: GlobalSearchOptions = {}
): Promise<GlobalSearchResult> {
  const q = rawQuery.trim();
  const limit = Math.min(Math.max(options.limit ?? 10, 1), 50);
  const typeFilter = options.type && options.type !== 'all' ? options.type : null;

  if (q.length < 2) {
    return { items: [], totalCount: 0 };
  }

  const supabase = await createClient();
  const pattern = `%${escapeIlike(q)}%`;

  const [companyNewsRes, learnRes, productNewsRes, researchRes] = await Promise.all([
    supabase
      .from('company_news')
      .select('id, slug, title, summary, category, cover_image_url, created_at')
      .eq('is_published', true)
      .or(`title.ilike.${pattern},summary.ilike.${pattern},category.ilike.${pattern}`)
      .order('created_at', { ascending: false })
      .limit(limit),

    supabase
      .from('learn_articles')
      .select('id, slug, title, summary, category, published_at, created_at')
      .eq('is_published', true)
      .or(`title.ilike.${pattern},summary.ilike.${pattern},category.ilike.${pattern}`)
      .order('published_at', { ascending: false })
      .limit(limit),

    supabase
      .from('product_news')
      .select('id, slug, title, summary, created_at')
      .eq('is_published', true)
      .or(`title.ilike.${pattern},summary.ilike.${pattern}`)
      .order('created_at', { ascending: false })
      .limit(limit),

    supabase
      .from('research_papers')
      .select('id, slug, title, summary, category, published_at, created_at')
      .eq('is_published', true)
      .or(`title.ilike.${pattern},summary.ilike.${pattern}`)
      .limit(limit),
  ]);

  const dbItems: SearchResultItem[] = [
    ...(companyNewsRes.data ?? []).map((row) => ({
      id: `company-news-${row.id}`,
      type: 'Company News',
      title: row.title,
      excerpt: row.summary ?? null,
      category: row.category ?? 'Company News',
      href: `/company-news/${row.slug || row.id}`,
      imageUrl: row.cover_image_url ?? null,
      showImage: Boolean(row.cover_image_url),
      publishedAt: row.created_at ?? null,
    })),
    ...(learnRes.data ?? []).map((row) => ({
      id: `learn-${row.id}`,
      type: 'Learn',
      title: row.title,
      excerpt: row.summary ?? null,
      category: row.category ?? 'Learn',
      href: `/learn/${row.slug || row.id}`,
      imageUrl: null,
      showImage: false,
      publishedAt: row.published_at ?? row.created_at ?? null,
    })),
    ...(productNewsRes.data ?? []).map((row) => ({
      id: `product-news-${row.id}`,
      type: 'Product News',
      title: row.title,
      excerpt: row.summary ?? null,
      category: 'Product News',
      href: `/product-news/${row.slug || row.id}`,
      imageUrl: null,
      showImage: false,
      publishedAt: row.created_at ?? null,
    })),
    ...(researchRes.data ?? []).map((row) => {
      const r = row as Record<string, unknown>;
      return {
        id: `research-${String(r.id)}`,
        type: 'Research Paper',
        title: String(r.title ?? ''),
        excerpt: (r.summary as string | null) ?? null,
        category: (r.category as string | null) ?? 'Research',
        href: `/research/${String(r.slug || r.id)}`,
        imageUrl: null,
        showImage: false,
        publishedAt: (r.published_at as string | null) ?? (r.created_at as string | null) ?? null,
      };
    }),
  ];

  const staticItems = matchStaticPages(q).filter((item) =>
    typeFilter ? item.type === typeFilter : true
  );
  const filteredDbItems = dbItems.filter((item) =>
    typeFilter ? item.type === typeFilter : true
  );

  const lower = q.toLowerCase();
  filteredDbItems.sort((a, b) => {
    const aTitle = a.title.toLowerCase().includes(lower) ? 1 : 0;
    const bTitle = b.title.toLowerCase().includes(lower) ? 1 : 0;
    if (aTitle !== bTitle) return bTitle - aTitle;
    return (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '');
  });

  // Keep up to 3 plain/static pages (About, Contact, etc.) visible when viewing all types
  const reservedStatic = typeFilter ? [] : staticItems.slice(0, Math.min(3, limit));
  const remainingDb = filteredDbItems.slice(0, Math.max(0, limit - reservedStatic.length));
  const combined = [...remainingDb, ...reservedStatic];

  return {
    items: combined.slice(0, limit),
    totalCount: filteredDbItems.length + staticItems.length,
  };
}