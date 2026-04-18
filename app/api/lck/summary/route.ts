import { NextResponse } from 'next/server';
import { getLckSummary } from '@/lib/data';

/**
 * GET /api/lck/summary?date=2026-04-01&team=한화&standings=1
 *
 * Mirrors the public `getLckSummary` function from the skill doc.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') ?? new Date().toISOString().slice(0, 10);
  const team = searchParams.get('team') ?? undefined;
  const includeStandings = searchParams.get('standings') === '1';

  try {
    const summary = await getLckSummary(date, { team, includeStandings });
    return NextResponse.json(summary);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
