import type { Team, Match, LiveGame } from '@/lib/types';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { fmt } from '@/lib/utils/cn';

interface LiveMatchCardProps {
  match: Match;
  live: LiveGame;
  teamA: Team;
  teamB: Team;
}

export function LiveMatchCard({ match, live, teamA, teamB }: LiveMatchCardProps) {
  const blue = live.teams.blue;
  const red = live.teams.red;
  const aIsBlue = blue.id === teamA.id;
  const blueTeam = aIsBlue ? teamA : teamB;
  const redTeam = aIsBlue ? teamB : teamA;

  const winProb = live.turningPoints[live.turningPoints.length - 1]?.winProbability ?? 0.5;
  const aWinning = match.teamA.score > match.teamB.score;

  return (
    <div className="relative bg-gradient-to-b from-bg-primary to-bg-deep border border-gold-soft overflow-hidden">
      {/* Top bar */}
      <div className="flex justify-between items-center px-6 py-3 bg-accent-danger/10 border-b border-accent-danger/30 font-mono text-xs tracking-wider">
        <div className="flex items-center gap-2.5">
          <span className="w-[7px] h-[7px] bg-accent-danger rounded-full animate-pulse-red" />
          <span className="text-gold-bright">LIVE · GAME {live.gameNumber}</span>
          <span className="text-gold-dark">·</span>
          <span className="text-gold-muted">{fmt.time(live.gameTime)} elapsed</span>
        </div>
        <div className="text-gold-dark">
          {match.venue} · best of {match.bestOf}
        </div>
      </div>

      {/* Body */}
      <div className="px-10 py-8 grid grid-cols-[1fr_auto_1fr] items-center gap-8">
        <div className="flex items-center gap-4">
          <TeamCrest color={teamA.color} code={teamA.logo} size="xl" />
          <div className="flex flex-col">
            <span className="font-display text-xl text-gold-bright">{teamA.nameKo}</span>
            <span className="font-mono text-xs text-gold-muted mt-1 tracking-wider">
              {teamA.record.wins}-{teamA.record.losses} · #{teamA.rank}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 px-6">
          <span
            className={`font-display text-5xl font-semibold leading-none ${
              !aWinning ? 'text-gold-muted' : 'text-gold-bright'
            }`}
          >
            {match.teamA.score}
          </span>
          <span className="w-2 h-2 bg-gold rotate-45" />
          <span
            className={`font-display text-5xl font-semibold leading-none ${
              aWinning ? 'text-gold-muted' : 'text-gold-bright'
            }`}
          >
            {match.teamB.score}
          </span>
        </div>

        <div className="flex items-center gap-4 flex-row-reverse">
          <TeamCrest color={teamB.color} code={teamB.logo} size="xl" />
          <div className="flex flex-col text-right">
            <span className="font-display text-xl text-gold-bright">{teamB.nameKo}</span>
            <span className="font-mono text-xs text-gold-muted mt-1 tracking-wider">
              {teamB.record.wins}-{teamB.record.losses} · #{teamB.rank}
            </span>
          </div>
        </div>
      </div>

      {/* Meta strip */}
      <div className="grid grid-cols-4 border-t border-dim">
        <MetaCell label="Kills" value={`${blue.kills} — ${red.kills}`} />
        <MetaCell label="Gold" value={`${fmt.gold(blue.gold)} — ${fmt.gold(red.gold)}`} />
        <MetaCell label="Towers" value={`${blue.towers} — ${red.towers}`} />
        <MetaCell
          label="Win prob"
          value={`${(winProb * 100).toFixed(0)}%`}
          accent={winProb >= 0.5 ? blueTeam.color : redTeam.color}
        />
      </div>
    </div>
  );
}

function MetaCell({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="px-5 py-4 border-r border-dim last:border-r-0 text-center">
      <div className="eyebrow text-[0.62rem] mb-1.5">{label}</div>
      <div className="font-display text-lg" style={{ color: accent ?? '#f0e6d2' }}>
        {value}
      </div>
    </div>
  );
}
