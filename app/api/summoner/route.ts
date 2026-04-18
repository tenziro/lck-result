import { NextResponse } from 'next/server';
import { getSummonerSnapshot, type RiotRegion } from '@/lib/api/riotgames';

/**
 * GET /api/summoner?id=Faker%23KR1&region=kr
 *
 * Returns a full snapshot (account + summoner + ranked + recent matches)
 * for a Riot ID. Requires RIOT_API_KEY.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const riotId = searchParams.get('id');
  const region = (searchParams.get('region') ?? 'kr') as RiotRegion;
  const count = Number(searchParams.get('matches') ?? 5);

  if (!riotId) {
    return NextResponse.json(
      { error: 'Missing `id` query param. Format: Name#TAG' },
      { status: 400 }
    );
  }

  try {
    const snapshot = await getSummonerSnapshot(riotId, region, count);
    return NextResponse.json(snapshot);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    const status = message.includes('not found') ? 404
      : message.includes('auth failed') ? 401
      : message.includes('rate limit') ? 429
      : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
