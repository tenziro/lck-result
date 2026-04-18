import Link from 'next/link';
import type { Match, Team } from '@/lib/types';
import { TeamCrest } from '@/components/ui/TeamCrest';

interface RecentMatchesProps {
  matches: Match[];
  teamById: Record<string, Team>;
}

export function RecentMatches({ matches, teamById }: RecentMatchesProps) {
  return (
    <div className="space-y-2">
      {matches.map((m) => {
        const A = teamById[m.teamA.id];
        const B = teamById[m.teamB.id];
        if (!A || !B) return null;
        const aWon = m.teamA.score > m.teamB.score;

        return (
          <Link
            href={`/schedule#${m.id}`}
            key={m.id}
            className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-3.5
                       bg-bg-primary border border-dim hover:border-gold-soft transition-colors"
          >
            <div>
              <div className="font-mono text-[0.7rem] text-gold-dark tracking-wider mb-1">
                {m.date} · {m.blockName}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <TeamCrest color={A.color} code={A.logo} size="sm" />
                <span className={aWon ? 'text-gold-bright' : 'text-gold-muted'}>{A.nameKo}</span>
              </div>
            </div>

            <div className="font-display font-semibold text-lg px-4 border-l border-r border-dim">
              <span className={aWon ? 'text-gold-bright' : 'text-gold-muted'}>
                {m.teamA.score}
              </span>
              <span className="text-gold-dark mx-1.5">—</span>
              <span className={!aWon ? 'text-gold-bright' : 'text-gold-muted'}>
                {m.teamB.score}
              </span>
            </div>

            <div className="text-right">
              <div className="font-mono text-[0.7rem] text-gold-dark tracking-wider mb-1">
                {m.time}
              </div>
              <div className="flex items-center gap-2 text-sm flex-row-reverse">
                <TeamCrest color={B.color} code={B.logo} size="sm" />
                <span className={!aWon ? 'text-gold-bright' : 'text-gold-muted'}>{B.nameKo}</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
