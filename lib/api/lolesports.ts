// ============================================================
// LoL Esports API Client
// ============================================================
// Wraps the official Riot LoL Esports endpoints documented at:
//   https://esports-api.lolesports.com
//   https://feed.lolesports.com
//
// NOTE on auth:
//   LoL Esports uses an `x-api-key` header. The public web-app
//   fallback key is well known but rotates. Override with the
//   LOLESPORTS_API_KEY env var in production.
// ============================================================

const ESPORTS_API = 'https://esports-api.lolesports.com/persisted/gw';
const FEED_API = 'https://feed.lolesports.com/livestats/v1';

// The LCK league ID on the LoL Esports API. Stable across seasons.
export const LCK_LEAGUE_ID = '98767991310872058';

// Public fallback key used by the official web app. Override in prod.
const DEFAULT_API_KEY = '0TvQnueqKa5mxJntVWt0w4LpLfEkrV1Ta8rQBb9Z';

function getApiKey(): string {
  return process.env.LOLESPORTS_API_KEY || DEFAULT_API_KEY;
}

interface FetchOptions {
  hl?: string; // locale, e.g. 'ko-KR'
  revalidate?: number; // Next.js ISR, seconds
}

async function esportsFetch<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  opts: FetchOptions = {}
): Promise<T> {
  const url = new URL(`${ESPORTS_API}/${path}`);
  url.searchParams.set('hl', opts.hl ?? 'ko-KR');
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) url.searchParams.set(k, String(v));
  }

  const res = await fetch(url.toString(), {
    headers: { 'x-api-key': getApiKey() },
    next: { revalidate: opts.revalidate ?? 60 },
  });

  if (!res.ok) {
    throw new Error(`LoL Esports API ${path} failed: ${res.status} ${res.statusText}`);
  }
  const json = await res.json();
  return json.data as T;
}

async function feedFetch<T>(path: string, opts: FetchOptions = {}): Promise<T> {
  const res = await fetch(`${FEED_API}/${path}`, {
    next: { revalidate: opts.revalidate ?? 10 },
  });
  if (!res.ok) {
    throw new Error(`LoL Esports Feed ${path} failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

// ============================================================
// Typed responses (partial — only what we use)
// ============================================================

export interface ApiSchedule {
  schedule: {
    pages: { older: string | null; newer: string | null };
    events: ApiScheduleEvent[];
  };
}

export interface ApiScheduleEvent {
  startTime: string;
  state: 'unstarted' | 'inProgress' | 'completed';
  type: 'match' | 'show';
  blockName: string;
  league: { name: string; slug: string };
  match?: {
    id: string;
    teams: ApiTeam[];
    strategy: { type: 'bestOf'; count: number };
  };
}

export interface ApiTeam {
  name: string;
  code: string;
  image: string;
  result?: { outcome: 'win' | 'loss'; gameWins: number };
  record?: { wins: number; losses: number };
}

export interface ApiStandings {
  standings: Array<{
    stages: Array<{
      name: string;
      sections: Array<{
        rankings: Array<{
          ordinal: number;
          teams: ApiTeam[];
        }>;
      }>;
    }>;
  }>;
}

export interface ApiTournamentsForLeague {
  leagues: Array<{
    tournaments: Array<{ id: string; slug: string; startDate: string; endDate: string }>;
  }>;
}

export interface ApiEventDetails {
  event: {
    id: string;
    match: {
      teams: ApiTeam[];
      games: Array<{
        id: string;
        state: 'unstarted' | 'inProgress' | 'completed';
        number: number;
        vods: Array<{ parameter: string; locale: string }>;
      }>;
    };
  };
}

export interface ApiLiveWindow {
  esportsGameId: string;
  esportsMatchId: string;
  gameMetadata: {
    blueTeamMetadata: ApiTeamMetadata;
    redTeamMetadata: ApiTeamMetadata;
  };
  frames: Array<ApiFrame>;
}

export interface ApiTeamMetadata {
  esportsTeamId: string;
  participantMetadata: Array<{
    participantId: number;
    summonerName: string;
    championId: string;
    role: string;
  }>;
}

export interface ApiFrame {
  rfc460Timestamp: string;
  gameState: string;
  blueTeam: {
    totalGold: number;
    inhibitors: number;
    towers: number;
    barons: number;
    totalKills: number;
    dragons: string[];
  };
  redTeam: {
    totalGold: number;
    inhibitors: number;
    towers: number;
    barons: number;
    totalKills: number;
    dragons: string[];
  };
}

// ============================================================
// High-level API surface
// ============================================================

export const LolEsportsAPI = {
  /** GET /getSchedule — paginated schedule for a league */
  getSchedule: (leagueId: string = LCK_LEAGUE_ID, pageToken?: string, opts?: FetchOptions) =>
    esportsFetch<ApiSchedule>(
      'getSchedule',
      { leagueId, pageToken },
      { revalidate: 60, ...opts }
    ),

  /** GET /getTournamentsForLeague — list of season tournaments */
  getTournamentsForLeague: (leagueId: string = LCK_LEAGUE_ID, opts?: FetchOptions) =>
    esportsFetch<ApiTournamentsForLeague>(
      'getTournamentsForLeague',
      { leagueId },
      { revalidate: 3600, ...opts }
    ),

  /** GET /getStandings — standings for a specific tournament */
  getStandings: (tournamentId: string, opts?: FetchOptions) =>
    esportsFetch<ApiStandings>(
      'getStandings',
      { tournamentId },
      { revalidate: 300, ...opts }
    ),

  /** GET /getEventDetails — full match details */
  getEventDetails: (matchId: string, opts?: FetchOptions) =>
    esportsFetch<ApiEventDetails>(
      'getEventDetails',
      { id: matchId },
      { revalidate: 60, ...opts }
    ),

  /** GET feed/window/{gameId} — live snapshot frames (10s cadence) */
  getLiveWindow: (gameId: string, opts?: FetchOptions) =>
    feedFetch<ApiLiveWindow>(`window/${gameId}`, { revalidate: 10, ...opts }),

  /** GET feed/details/{gameId} — per-participant details */
  getLiveDetails: (gameId: string, opts?: FetchOptions) =>
    feedFetch<unknown>(`details/${gameId}`, { revalidate: 10, ...opts }),
};
