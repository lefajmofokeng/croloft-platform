import { NextRequest, NextResponse } from 'next/server';
import { runGlobalSearch } from '@/lib/global-search';

function parseLimit(raw: string | null): number {
  const parsed = Number.parseInt(raw ?? '10', 10);
  if (Number.isNaN(parsed) || parsed < 1) return 10;
  return Math.min(parsed, 50);
}

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim();
  const limit = parseLimit(req.nextUrl.searchParams.get('limit'));

  if (q.length < 2) {
    return NextResponse.json({ items: [] });
  }

  const { items } = await runGlobalSearch(q, { limit });
  return NextResponse.json({ items });
}