// ============================================================
// Oracle's Elixir cache types + reader
// ============================================================
// The cache JSON is produced by scripts/sync-oracle.js from an
// Oracle's Elixir CSV. We load it at request time (cached by the
// filesystem) and expose it through typed helpers.
// ============================================================

import fs from 'node:fs';
import path from 'node:path';

export interface OraclePlayer {
  id: string;
  name: string;
  team: string;
  position: string;
  games: number;
  wins: number;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  gold: number;
  dpm: number;
  visionscore: number;
  avgKDA: number;
  avgCs: number;
  avgGold: number;
  avgDpm: number;
  avgVisionscore: number;
  winrate: number;
  championPool: { champion: string; games: number }[];
}

export interface OracleGame {
  gameid: string;
  date: string;
  league: string;
  split: string;
  patch: string;
  duration: number;
  blue: {
    team: string | null;
    win: boolean;
    players: Array<{
      name: string;
      position: string;
      champion: string;
      kda: [number, number, number];
      cs: number;
      gold: number;
      dpm: number;
      visionscore: number;
    }>;
  };
  red: OracleGame['blue'];
}

export interface OracleChampion {
  name: string;
  picks: number;
  wins: number;
  losses: number;
  winRate: number;
  byRole: Record<string, { picks: number; wins: number }>;
}

export interface OracleCache {
  meta: {
    rowCount: number;
    gameCount: number;
    playerCount: number;
    championCount: number;
    patches: string[];
    leagues: string[];
    generatedAt: string;
  };
  games: Record<string, OracleGame>;
  players: Record<string, OraclePlayer>;
  champions: Record<string, OracleChampion>;
}

let _cache: OracleCache | null | undefined;

/**
 * Read the Oracle cache from disk. Returns `null` if no cache has
 * been generated yet (run `npm run sync-oracle` first).
 */
export function readOracleCache(): OracleCache | null {
  if (_cache !== undefined) return _cache;

  const p = path.resolve(process.cwd(), 'lib/oracle-cache.json');
  if (!fs.existsSync(p)) {
    _cache = null;
    return null;
  }
  try {
    const raw = fs.readFileSync(p, 'utf8');
    _cache = JSON.parse(raw) as OracleCache;
    return _cache;
  } catch {
    _cache = null;
    return null;
  }
}

/** Normalize Oracle team name (e.g. "Gen.G") to canonical team id ("geng"). */
export function oracleTeamToId(oracleName: string): string {
  const map: Record<string, string> = {
    'Gen.G': 'geng', 'Hanwha Life Esports': 'hle', 'HLE': 'hle',
    'T1': 't1', 'Dplus KIA': 'dk', 'DK': 'dk',
    'KT Rolster': 'kt', 'Kwangdong Freecs': 'kdf',
    'DN FREECS': 'dnf', 'BNK FearX': 'bro',
    'DRX': 'drx', 'Nongshim RedForce': 'ns', 'NS RedForce': 'ns', 'NS': 'ns',
  };
  return map[oracleName] || oracleName.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Get all players, optionally filtered by team id. */
export function getOraclePlayers(teamId?: string): OraclePlayer[] {
  const cache = readOracleCache();
  if (!cache) return [];
  const all = Object.values(cache.players);
  if (!teamId) return all;
  return all.filter((p) => oracleTeamToId(p.team) === teamId);
}

/** Look up one player by slug or id. */
export function getOraclePlayer(slug: string): OraclePlayer | null {
  const cache = readOracleCache();
  if (!cache) return null;
  // Direct id hit
  if (cache.players[slug]) return cache.players[slug];
  // Name-based slug fallback
  const normalized = slug.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const p of Object.values(cache.players)) {
    if (p.name.toLowerCase().replace(/[^a-z0-9]/g, '') === normalized) return p;
  }
  return null;
}

/** URL-safe slug for a player. */
export function playerSlug(p: OraclePlayer): string {
  return p.name.toLowerCase().replace(/[^a-z0-9]/g, '');
}
