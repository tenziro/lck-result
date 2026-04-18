import Link from 'next/link';
import type { Team } from '@/lib/types';
import { TeamCrest } from '@/components/ui/TeamCrest';

interface StandingsPreviewProps {
  teams: Team[];
}

export function StandingsPreview({ teams }: StandingsPreviewProps) {
  return (
    <div>
      {teams.map((t) => {
        const streakClass = t.streak.startsWith('W') ? 'text-hex-teal' : 'text-accent-danger';
        return (
          <Link
            href={`/teams/${t.id}`}
            key={t.id}
            className="grid grid-cols-[28px_28px_1fr_auto_auto] items-center gap-3 px-3 py-2.5
                       border-b border-dim last:border-b-0 text-sm hover:bg-bg-tertiary transition-colors"
          >
            <span className="font-mono text-gold text-center">{t.rank}</span>
            <TeamCrest color={t.color} code={t.logo} size="sm" />
            <span className="text-gold-bright">{t.nameKo}</span>
            <span className="font-mono text-xs text-gold">
              {t.record.wins}-{t.record.losses}
            </span>
            <span className={`font-mono text-[0.7rem] px-1.5 py-0.5 border border-current min-w-[36px] text-center ${streakClass}`}>
              {t.streak}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
