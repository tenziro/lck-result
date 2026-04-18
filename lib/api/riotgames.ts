// ============================================================
// Riot Games API Client
// ============================================================
// SEPARATE from LoL Esports API. This client calls the personal
// summoner / match-history endpoints documented at:
//   https://developer.riotgames.com/apis
//
// Use cases for this file:
//   - Fetching a pro player's solo queue account (e.g. Faker's T1 Faker)
//   - Pulling recent ranked matches for any summoner
//   - Reading live champion / item meta from Data Dragon
//
// Auth:
//   RIOT_API_KEY env var, format `RGAPI-xxxxxxxx-...`
//   Development keys expire every 24 hours and have strict rate limits
//   (20 req / 1s, 100 req / 2 min). For production, apply for a
//   personal / production key via developer.riotgames.com.
//
// Do NOT confuse this with LOLESPORTS_API_KEY — different service.
// ============================================================

export type RiotRegion =
  | 'kr' | 'na1' | 'euw1' | 'eun1' | 'jp1'
  | 'br1' | 'la1' | 'la2' | 'oc1' | 'tr1' | 'ru';

/** Regional cluster for match-v5 and account-v1. */
export type RiotCluster = 'americas' | 'asia' | 'europe' | 'sea';

/** Map a platform region to its regional cluster for account-v1 / match-v5. */
export function regionToCluster(region: RiotRegion): RiotCluster {
  switch (region) {
    case 'kr': case 'jp1':
      return 'asia';
    case 'na1': case 'br1': case 'la1': case 'la2':
      return 'americas';
    case 'euw1': case 'eun1': case 'tr1': case 'ru':
      return 'europe';
    case 'oc1':
      return 'sea';
  }
}

function getApiKey(): string | null {
  return process.env.RIOT_API_KEY || null;
}

async function riotFetch<T>(url: string, revalidate = 300): Promise<T> {
  const key = getApiKey();
  if (!key) {
    throw new Error(
      'RIOT_API_KEY is not set. Get one at https://developer.riotgames.com and add it to .env.local'
    );
  }
  const res = await fetch(url, {
    headers: { 'X-Riot-Token': key },
    next: { revalidate },
  });
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error(`Riot API auth failed (${res.status}). Key may be expired — dev keys only last 24h.`);
    }
    if (res.status === 404) {
      throw new Error(`Riot API resource not found (${res.status}). Check summoner name / region.`);
    }
    if (res.status === 429) {
      throw new Error(`Riot API rate limit hit (429). Wait a moment and retry.`);
    }
    throw new Error(`Riot API request failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

// ============================================================
// Typed responses (partial — commonly used fields only)
// ============================================================

export interface RiotAccount {
  puuid: string;
  gameName: string;
  tagLine: string;
}

export interface RiotSummoner {
  id: string;
  accountId: string;
  puuid: string;
  name: string;          // deprecated in API but still returned
  profileIconId: number;
  revisionDate: number;
  summonerLevel: number;
}

export interface RiotLeagueEntry {
  queueType: 'RANKED_SOLO_5x5' | 'RANKED_FLEX_SR' | string;
  tier: string;           // e.g. 'CHALLENGER'
  rank: string;           // e.g. 'I'
  leaguePoints: number;
  wins: number;
  losses: number;
  hotStreak: boolean;
  veteran: boolean;
  freshBlood: boolean;
  inactive: boolean;
}

export interface RiotMatchInfo {
  gameCreation: number;
  gameDuration: number;
  gameId: number;
  gameMode: string;
  gameType: string;
  gameVersion: string;
  queueId: number;
  participants: RiotParticipant[];
}

export interface RiotParticipant {
  puuid: string;
  summonerName: string;
  championName: string;
  championId: number;
  teamId: 100 | 200;
  win: boolean;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  goldEarned: number;
  totalDamageDealtToChampions: number;
  visionScore: number;
  teamPosition: string;  // 'TOP' | 'JUNGLE' | 'MIDDLE' | 'BOTTOM' | 'UTILITY'
}

export interface RiotMatch {
  metadata: { matchId: string; participants: string[] };
  info: RiotMatchInfo;
}

// ============================================================
// High-level API surface
// ============================================================

export const RiotAPI = {
  /**
   * Resolve a Riot ID (gameName#tagLine) to an Account.
   * Use this for modern lookups — /summoner-v4/by-name was deprecated.
   */
  accountByRiotId: (gameName: string, tagLine: string, cluster: RiotCluster = 'asia') =>
    riotFetch<RiotAccount>(
      `https://${cluster}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`,
      3600
    ),

  /** Get a summoner by puuid on a specific platform region. */
  summonerByPuuid: (puuid: string, region: RiotRegion = 'kr') =>
    riotFetch<RiotSummoner>(
      `https://${region}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${puuid}`,
      600
    ),

  /** Get ranked league entries for a summoner id. */
  leagueEntriesBySummoner: (summonerId: string, region: RiotRegion = 'kr') =>
    riotFetch<RiotLeagueEntry[]>(
      `https://${region}.api.riotgames.com/lol/league/v4/entries/by-summoner/${summonerId}`,
      300
    ),

  /** Recent match ids for a puuid. */
  matchIdsByPuuid: (puuid: string, cluster: RiotCluster = 'asia', count = 10) =>
    riotFetch<string[]>(
      `https://${cluster}.api.riotgames.com/lol/match/v5/matches/by-puuid/${puuid}/ids?count=${count}`,
      300
    ),

  /** One match detail. */
  match: (matchId: string, cluster: RiotCluster = 'asia') =>
    riotFetch<RiotMatch>(
      `https://${cluster}.api.riotgames.com/lol/match/v5/matches/${matchId}`,
      3600
    ),
};

// ============================================================
// Composed helper: full summoner snapshot
// ============================================================

export interface SummonerSnapshot {
  account: RiotAccount;
  summoner: RiotSummoner;
  leagueEntries: RiotLeagueEntry[];
  recentMatches: RiotMatch[];
}

/**
 * One-call fetch for a solo-queue summoner snapshot.
 * Handles the Riot-ID → puuid → summoner → league → matches chain.
 */
export async function getSummonerSnapshot(
  riotId: string,
  region: RiotRegion = 'kr',
  matchCount = 5
): Promise<SummonerSnapshot> {
  const [gameName, tagLine] = riotId.includes('#')
    ? riotId.split('#', 2)
    : [riotId, region.toUpperCase().replace(/[0-9]/g, '')];

  if (!gameName || !tagLine) {
    throw new Error(`Invalid Riot ID "${riotId}". Use the format "Name#TAG".`);
  }

  const cluster = regionToCluster(region);
  const account = await RiotAPI.accountByRiotId(gameName, tagLine, cluster);
  const summoner = await RiotAPI.summonerByPuuid(account.puuid, region);
  const leagueEntries = await RiotAPI.leagueEntriesBySummoner(summoner.id, region);

  const ids = await RiotAPI.matchIdsByPuuid(account.puuid, cluster, matchCount);
  const recentMatches = await Promise.all(ids.map((id) => RiotAPI.match(id, cluster)));

  return { account, summoner, leagueEntries, recentMatches };
}
