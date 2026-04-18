import { NextResponse } from 'next/server';
import { getLiveGame } from '@/lib/data';

/**
 * GET /api/lck/live
 *
 * Returns the current in-progress LCK game snapshot with turning
 * points, gold timeline, and participant stats. Returns 204 if no
 * game is live.
 */
export async function GET() {
  try {
    const live = await getLiveGame();
    if (!live) {
      return new NextResponse(null, { status: 204 });
    }
    return NextResponse.json(live);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
