// src/app/api/search/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { runGlobalSearch } from '@/lib/global-search';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') ?? '';
  const type = searchParams.get('type') ?? 'all';
  const rawLimit = Number.parseInt(searchParams.get('limit') ?? '10', 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 30) : 10;

  if (q.trim().length < 2) {
    return NextResponse.json(
      { items: [], totalCount: 0 },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const result = await runGlobalSearch(q, { limit, type });
  return NextResponse.json(result, {
    headers: { 'Cache-Control': 'no-store' },
  });
}