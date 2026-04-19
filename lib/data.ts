// ============================================================
// Data provider facade
// ============================================================
// Single entry point for the UI layer. Live-first by default.
//
// Source selection:
//   default      → live LoL Esports API + Oracle's Elixir cache
//   USE_MOCK=1   → bundled mock data (dev-only fallback)
//
// When the live API is unreachable and mock is disabled, the UI
// renders a principled empty state — never stale fabricated data.
// ============================================================

import type {
  Team,
  TeamsPayload,
  MatchesPayload,
  LiveGame,
  MetaData,
  LckSummary,
  LckSummaryOptions,
  ChampionStats,
  Role,
  Tier,
} from './types';

import { MOCK_TEAMS } from './mock/teams';
import { MOCK_MATCHES } from './mock/matches';
import { MOCK_LIVE_GAME } from './mock/live-game';
import { MOCK_META } from './mock/meta';

import { LolEsportsAPI, LCK_LEAGUE_ID } from './api/lolesports';
import { adaptScheduleEvent, adaptLiveWindow } from './api/adapter';
import { findTeamByAlias } from './utils/team-alias';
import { readOracleCache, oracleTeamToId } from './oracle';

// ---- Config -------------------------------------------------

/**
 * Mock data is OFF by default. Enable only with USE_MOCK=1 for local
 * development without an API key. The deployed site always runs live.
 */
function useMock(): boolean {
  return process.env.USE_MOCK === '1' || process.env.USE_MOCK_DATA === '1';
}

let warned = false;
function warnOnce(msg: string) {
  if (warned) return;
  warned = true;
  console.warn(`[data] ${msg}`);
}

// ---- Teams --------------------------------------------------

export async function getTeams(): Promise<TeamsPayload> {
  if (useMock()) return MOCK_TEAMS;

  const cache = readOracleCache();
  if (!cache) {
    warnOnce('No Oracle cache. Run `npm run sync-oracle` or set USE_MOCK=1.');
    return { season: '', patch: '', updated: new Date().toISOString(), teams: [] };
  }

  const records: Record<string, { wins: number; losses: number }> = {};
  for (const g of Object.values(cache.games)) {
    for (const side of ['blue', 'red'] as const) {
      const tId = g[side].team ? oracleTeamToId(g[side].team!) : null;
      if (!tId) continue;
      if (!records[tId]) records[tId] = { wins: 0, losses: 0 };
      if (g[side].win) records[tId].wins++;
      else records[tId].losses++;
    }
  }

  const teams: Team[] = MOCK_TEAMS.teams
    .map((meta) => ({
      ...meta,
      record: records[meta.id] ?? { wins: 0, losses: 0 },
    }))
    .sort((a, b) => {
      const aWinRate = a.record.wins + a.record.losses > 0
        ? a.record.wins / (a.record.wins + a.record.losses)
        : -1;
      const bWinRate = b.record.wins + b.record.losses > 0
        ? b.record.wins / (b.record.wins + b.record.losses)
        : -1;
      if (bWinRate !== aWinRate) return bWinRate - aWinRate;
      return b.record.wins - a.record.wins;
    });

  teams.forEach((t, i) => (t.rank = i + 1));

  return {
    season: 'LCK',
    patch: cache.meta.patches[cache.meta.patches.length - 1] || '',
    updated: cache.meta.generatedAt,
    teams,
  };
}

export async function getTeam(id: string): Promise<Team | undefined> {
  const { teams } = await getTeams();
  return teams.find((t) => t.id === id);
}

// ---- Matches / schedule -------------------------------------

export async function getMatches(): Promise<MatchesPayload> {
  if (useMock()) return MOCK_MATCHES;

  try {
    const raw = await LolEsportsAPI.getSchedule(LCK_LEAGUE_ID);
    const matches = raw.schedule.events
      .map(adaptScheduleEvent)
      .filter((m): m is NonNullable<typeof m> => m !== null);
    return { updated: new Date().toISOString(), matches };
  } catch (err) {
    warnOnce(`live schedule fetch failed (${err instanceof Error ? err.message : 'unknown'}).`);
    return { updated: new Date().toISOString(), matches: [] };
  }
}

export async function getMatchesByDate(date: string): Promise<MatchesPayload['matches']> {
  const all = await getMatches();
  return all.matches.filter((m) => m.date === date);
}

// ---- Live game ----------------------------------------------

export async function getLiveGame(): Promise<LiveGame | null> {
  if (useMock()) return MOCK_LIVE_GAME;

  const { matches } = await getMatches();
  const live = matches.find((m) => m.status === 'live');
  if (!live) return null;

  try {
    const event = await LolEsportsAPI.getEventDetails(live.id);
    const inProgressGame = event.event.match.games.find((g) => g.state === 'inProgress');
    if (!inProgressGame) return null;
    const window = await LolEsportsAPI.getLiveWindow(inProgressGame.id);
    const adapted = adaptLiveWindow(window, live.id);
    return { ...adapted, gameNumber: inProgressGame.number };
  } catch (err) {
    warnOnce(`live game fetch failed (${err instanceof Error ? err.message : 'unknown'}).`);
    return null;
  }
}

// ---- Meta / patch -------------------------------------------

const TIER_THRESHOLDS: Array<[number, Tier]> = [
  [0.58, 'S+'], [0.53, 'S'], [0.50, 'A'], [0.47, 'B'],
];

function assignTier(winRate: number): Tier {
  for (const [threshold, tier] of TIER_THRESHOLDS) {
    if (winRate >= threshold) return tier;
  }
  return 'C';
}

export async function getMeta(): Promise<MetaData> {
  if (useMock()) return MOCK_META;

  const cache = readOracleCache();
  if (!cache) {
    return {
      patch: '', previousPatch: '', sampleSize: 0,
      updated: new Date().toISOString(),
      summary: '',
      tierLists: { TOP: [], JUNGLE: [], MID: [], BOT: [], SUPPORT: [] },
      synergies: [],
    };
  }

  const roleMap: Record<string, Role> = {
    top: 'TOP', jng: 'JUNGLE', mid: 'MID', bot: 'BOT', sup: 'SUPPORT',
  };
  const byRole: Record<Role, Record<string, { picks: number; wins: number }>> = {
    TOP: {}, JUNGLE: {}, MID: {}, BOT: {}, SUPPORT: {},
  };

  for (const g of Object.values(cache.games)) {
    for (const side of ['blue', 'red'] as const) {
      for (const p of g[side].players) {
        const role = roleMap[p.position];
        if (!role) continue;
        if (!byRole[role][p.champion]) byRole[role][p.champion] = { picks: 0, wins: 0 };
        byRole[role][p.champion].picks++;
        if (g[side].win) byRole[role][p.champion].wins++;
      }
    }
  }

  const tierLists: Record<Role, ChampionStats[]> = {
    TOP: [], JUNGLE: [], MID: [], BOT: [], SUPPORT: [],
  };
  for (const role of Object.keys(byRole) as Role[]) {
    const total = Object.values(byRole[role]).reduce((s, c) => s + c.picks, 0) || 1;
    tierLists[role] = Object.entries(byRole[role])
      .map(([champion, stats]) => {
        const winRate = stats.picks / Math.max(stats.picks, 1) > 0 ? stats.wins / stats.picks : 0;
        return {
          champion,
          winRate: Number(winRate.toFixed(3)),
          pickRate: Number((stats.picks / total).toFixed(3)),
          banRate: 0,
          delta: 0,
          tier: assignTier(winRate),
        };
      })
      .sort((a, b) => b.winRate - a.winRate)
      .slice(0, 10);
  }

  return {
    patch: cache.meta.patches[cache.meta.patches.length - 1] || '',
    previousPatch: cache.meta.patches[cache.meta.patches.length - 2] || '',
    sampleSize: cache.meta.rowCount,
    updated: cache.meta.generatedAt,
    summary: `${cache.meta.gameCount}경기, ${cache.meta.playerCount}명 선수, ${cache.meta.championCount}챔피언 기반 분석.`,
    tierLists,
    synergies: [],
  };
}

// ---- getLckSummary ------------------------------------------

export async function getLckSummary(
  date: string,
  options: LckSummaryOptions = {}
): Promise<LckSummary> {
  const { teams } = await getTeams();
  const matches = await getMatchesByDate(date);

  let scopedMatches = matches;
  let team: Team | undefined;
  if (options.team) {
    team = findTeamByAlias(teams, options.team);
    if (team) {
      scopedMatches = matches.filter(
        (m) => m.teamA.id === team!.id || m.teamB.id === team!.id
      );
    }
  }

  const meta = await getMeta();
  const summary: LckSummary = { date, team, matches: scopedMatches, patch: meta.patch };
  if (options.includeStandings) {
    summary.standings = [...teams].sort((a, b) => a.rank - b.rank);
  }
  return summary;
}
