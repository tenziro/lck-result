// ============================================================
// API response adapter
// ============================================================
// Maps LoL Esports API payloads to internal domain types.
// The wire format is verbose and inconsistent; this layer
// keeps the mess out of the rest of the codebase.
// ============================================================

import type {
  ApiScheduleEvent,
  ApiLiveWindow,
  ApiFrame,
} from './lolesports';
import type { Match, MatchStatus, LiveGame, LiveTeamStats } from '../types';
import { resolveTeamId } from '../utils/team-alias';

function mapStatus(state: ApiScheduleEvent['state']): MatchStatus {
  switch (state) {
    case 'inProgress': return 'live';
    case 'completed':  return 'completed';
    default:           return 'upcoming';
  }
}

export function adaptScheduleEvent(ev: ApiScheduleEvent): Match | null {
  if (ev.type !== 'match' || !ev.match) return null;
  const [a, b] = ev.match.teams;
  const aId = resolveTeamId(a.code) ?? a.code.toLowerCase();
  const bId = resolveTeamId(b.code) ?? b.code.toLowerCase();
  const startDate = new Date(ev.startTime);

  return {
    id: ev.match.id,
    date: startDate.toISOString().slice(0, 10),
    time: startDate.toISOString().slice(11, 16),
    venue: 'LoL Park',
    blockName: ev.blockName,
    bestOf: ev.match.strategy.count,
    status: mapStatus(ev.state),
    teamA: { id: aId, score: a.result?.gameWins ?? 0 },
    teamB: { id: bId, score: b.result?.gameWins ?? 0 },
  };
}

/**
 * Reduce the frame series from a live window into an aggregated LiveGame.
 *
 * Note: the feed API emits a frame every 10s. We only keep samples every
 * ~5 minutes for the timeline; the latest frame is used for current stats.
 */
export function adaptLiveWindow(window: ApiLiveWindow, matchId: string): LiveGame {
  const frames = window.frames;
  const latest: ApiFrame = frames[frames.length - 1];

  const blueId =
    resolveTeamId(window.gameMetadata.blueTeamMetadata.esportsTeamId) ??
    window.gameMetadata.blueTeamMetadata.esportsTeamId;
  const redId =
    resolveTeamId(window.gameMetadata.redTeamMetadata.esportsTeamId) ??
    window.gameMetadata.redTeamMetadata.esportsTeamId;

  const blueTeam: LiveTeamStats = {
    id: blueId, side: 'blue',
    kills: latest.blueTeam.totalKills,
    gold: latest.blueTeam.totalGold,
    towers: latest.blueTeam.towers,
    dragons: latest.blueTeam.dragons.length,
    barons: latest.blueTeam.barons,
    heralds: 0, // not in window payload; details endpoint has it
  };
  const redTeam: LiveTeamStats = {
    id: redId, side: 'red',
    kills: latest.redTeam.totalKills,
    gold: latest.redTeam.totalGold,
    towers: latest.redTeam.towers,
    dragons: latest.redTeam.dragons.length,
    barons: latest.redTeam.barons,
    heralds: 0,
  };

  const firstTs = new Date(frames[0].rfc460Timestamp).getTime();
  const lastTs = new Date(latest.rfc460Timestamp).getTime();
  const gameTime = Math.floor((lastTs - firstTs) / 1000);

  // Sample timeline every 5 frames (~50s) to keep payload small
  const timeline = frames
    .filter((_, i) => i % 30 === 0 || i === frames.length - 1)
    .map((f) => ({
      t: Math.floor((new Date(f.rfc460Timestamp).getTime() - firstTs) / 1000),
      blue: f.blueTeam.totalGold,
      red: f.redTeam.totalGold,
    }));

  return {
    matchId,
    gameNumber: 1, // resolved via getEventDetails
    gameId: window.esportsGameId,
    updated: latest.rfc460Timestamp,
    gameTime,
    status: latest.gameState === 'finished' ? 'finished' : 'in_progress',
    teams: { blue: blueTeam, red: redTeam },
    goldTimeline: timeline,
    turningPoints: detectTurningPoints(frames, blueId, redId),
    participants: [], // populated via details endpoint
  };
}

// ============================================================
// Turning point heuristic
// ============================================================
// Live frames don't label events; we infer them from:
//   1. Sudden gold swings (>= 2k within a 30s window)
//   2. Tower/dragon/baron count changes
//   3. Simultaneous multi-kill events
//
// This is a first-pass heuristic. VOD/GRID-level analysis
// would be more precise (and is out of scope for live).
// ============================================================

import type { TurningPoint } from '../types';

function detectTurningPoints(
  frames: ApiFrame[],
  blueId: string,
  redId: string
): TurningPoint[] {
  const points: TurningPoint[] = [];
  const start = new Date(frames[0].rfc460Timestamp).getTime();

  for (let i = 3; i < frames.length; i++) {
    const prev = frames[i - 3];
    const cur = frames[i];
    const t = Math.floor((new Date(cur.rfc460Timestamp).getTime() - start) / 1000);

    const blueGain = cur.blueTeam.totalGold - prev.blueTeam.totalGold;
    const redGain = cur.redTeam.totalGold - prev.redTeam.totalGold;
    const goldDelta = blueGain - redGain;

    // Objective change
    if (cur.blueTeam.barons > prev.blueTeam.barons) {
      points.push({
        time: t, type: 'baron', title: 'blue team baron secure', team: blueId,
        summary: `블루 팀이 바론을 획득했습니다`,
        goldDelta: Math.max(Math.abs(goldDelta), 1500),
        winProbability: estimateWinProb(cur, 'blue'),
      });
      continue;
    }
    if (cur.redTeam.barons > prev.redTeam.barons) {
      points.push({
        time: t, type: 'baron', title: 'red team baron secure', team: redId,
        summary: `레드 팀이 바론을 획득했습니다`,
        goldDelta: -Math.max(Math.abs(goldDelta), 1500),
        winProbability: estimateWinProb(cur, 'red'),
      });
      continue;
    }

    // Gold swing
    if (Math.abs(goldDelta) >= 2000) {
      const winner = goldDelta > 0 ? 'blue' : 'red';
      points.push({
        time: t, type: 'teamfight',
        title: `${winner} team 한타 승리`,
        team: winner === 'blue' ? blueId : redId,
        summary: `${Math.abs(goldDelta / 1000).toFixed(1)}k 골드 스윙 감지`,
        goldDelta,
        winProbability: estimateWinProb(cur, winner),
      });
    }
  }

  // Keep top 5 most impactful
  return points
    .sort((a, b) => Math.abs(b.goldDelta) - Math.abs(a.goldDelta))
    .slice(0, 5)
    .sort((a, b) => a.time - b.time);
}

/**
 * Simple logistic estimate of blue-team win probability from the
 * current frame state. Based on gold + tower + dragon + baron diffs.
 * For `side === 'red'`, returns `1 - p(blue wins)`.
 */
function estimateWinProb(frame: ApiFrame, side: 'blue' | 'red'): number {
  const goldDiff = (frame.blueTeam.totalGold - frame.redTeam.totalGold) / 1000;
  const towerDiff = frame.blueTeam.towers - frame.redTeam.towers;
  const dragDiff = frame.blueTeam.dragons.length - frame.redTeam.dragons.length;
  const baronDiff = frame.blueTeam.barons - frame.redTeam.barons;

  // Weights tuned by hand against historical outcomes. Replace with
  // a proper logistic regression once you have training data.
  const logit = 0.12 * goldDiff + 0.25 * towerDiff + 0.15 * dragDiff + 0.4 * baronDiff;
  const p = 1 / (1 + Math.exp(-logit));
  return side === 'blue' ? p : 1 - p;
}
