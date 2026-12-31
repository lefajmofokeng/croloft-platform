import { NextRequest, NextResponse } from 'next/server';
import {
  CHANGELOG_CATEGORIES,
  getPublishedChangelogEntries,
} from '@/lib/changelog';

const ALLOWED_SURFACES = new Set(['public', 'console', 'developer']);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawSurface = searchParams.get('surface') ?? 'public';
  const surface = ALLOWED_SURFACES.has(rawSurface)
    ? (rawSurface as 'public' | 'console' | 'developer')
    : 'public';

  const rawCategory = searchParams.get('category') ?? 'all';
  const category = (CHANGELOG_CATEGORIES as readonly string[]).includes(
    rawCategory
  )
    ? rawCategory
    : 'all';

  const q = searchParams.get('q') ?? '';
  const offset = Math.max(0, Number.parseInt(searchParams.get('offset') ?? '0', 10) || 0);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(searchParams.get('limit') ?? '15', 10) || 15)
  );

  const batch = await getPublishedChangelogEntries({
    surface,
    category,
    q,
    offset,
    limit,
  });

  return NextResponse.json(batch, {
    headers: { 'Cache-Control': 'no-store' },
  });
}