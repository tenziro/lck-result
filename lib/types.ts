// ============================================================
// LCK Analytics — Core Domain Types
// Modeled after LoL Esports API + Oracle's Elixir schema
// ============================================================

export type TeamId = string;
export type Role = 'TOP' | 'JUNGLE' | 'MID' | 'BOT' | 'SUPPORT';
export type MatchStatus = 'upcoming' | 'live' | 'completed';
export type Tier = 'S+' | 'S' | 'A' | 'B' | 'C';

// --- Teams ----------------------------------------------------

export interface Team {
  id: TeamId;
  name: string;
  nameKo: string;
  aliases: string[];
  color: string;
  logo: string;
  record: { wins: number; losses: number };
  rank: number;
  powerRating: number;
  streak: string;
  roster: Player[];
}

export interface Player {
  role: Role;
  name: string;
  champion: string;
}

// --- Matches --------------------------------------------------

export interface Match {
  id: string;
  date: string;
  time: string;
  venue: string;
  blockName: string;
  bestOf: number;
  status: MatchStatus;
  teamA: { id: TeamId; score: number };
  teamB: { id: TeamId; score: number };
  games?: Game[];
}

export interface Game {
  game: number;
  winner: TeamId;
  duration: number;
  kills: [number, number];
}

// --- Live game snapshot ---------------------------------------

export interface LiveGame {
  matchId: string;
  gameNumber: number;
  gameId: string;
  updated: string;
  gameTime: number;
  status: 'in_progress' | 'paused' | 'finished';
  teams: {
    blue: LiveTeamStats;
    red: LiveTeamStats;
  };
  goldTimeline: GoldPoint[];
  turningPoints: TurningPoint[];
  participants: Participant[];
}

export interface LiveTeamStats {
  id: TeamId;
  side: 'blue' | 'red';
  kills: number;
  gold: number;
  towers: number;
  dragons: number;
  barons: number;
  heralds: number;
}

export interface GoldPoint {
  t: number;
  blue: number;
  red: number;
}

export interface TurningPoint {
  time: number;
  type: 'herald' | 'dragon' | 'baron' | 'teamfight' | 'objective' | 'tower';
  title: string;
  team: TeamId;
  summary: string;
  goldDelta: number;
  winProbability: number;
}

export interface Participant {
  team: TeamId;
  role: Role;
  player: string;
  champion: string;
  kda: string;
  cs: number;
  gold: number;
}

// --- Meta / patch ---------------------------------------------

export interface ChampionStats {
  champion: string;
  winRate: number;
  pickRate: number;
  banRate: number;
  delta: number;
  tier: Tier;
}

export interface Synergy {
  championA: string;
  championB: string;
  games: number;
  winRate: number;
  note: string;
}

export interface MetaData {
  patch: string;
  previousPatch: string;
  sampleSize: number;
  updated: string;
  summary: string;
  tierLists: Record<Role, ChampionStats[]>;
  synergies: Synergy[];
}

// --- API payloads ---------------------------------------------

export interface TeamsPayload {
  season: string;
  patch: string;
  updated: string;
  teams: Team[];
}

export interface MatchesPayload {
  updated: string;
  matches: Match[];
}

// --- getLckSummary (as documented in the spec) ---------------

export interface LckSummaryOptions {
  team?: string;
  includeStandings?: boolean;
}

export interface LckSummary {
  date: string;
  team?: Team;
  matches: Match[];
  standings?: Team[];
  patch: string;
}
