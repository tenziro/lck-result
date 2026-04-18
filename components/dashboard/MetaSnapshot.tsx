import type { MetaData, Role } from '@/lib/types';
import { fmt } from '@/lib/utils/cn';

const ROLES: Role[] = ['TOP', 'JUNGLE', 'MID', 'BOT', 'SUPPORT'];

interface MetaSnapshotProps {
  meta: MetaData;
}

export function MetaSnapshot({ meta }: MetaSnapshotProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {ROLES.map((role) => {
        const top = meta.tierLists[role][0];
        const color =
          top.winRate >= 0.55 ? '#16d4a7'
          : top.winRate >= 0.50 ? '#c8aa6e'
          : '#ef4444';

        return (
          <div
            key={role}
            className="relative bg-bg-primary border border-dim p-4 transition-all hover:border-gold-soft hover:-translate-y-0.5"
          >
            <div className="absolute top-2 right-2 font-display text-xs px-1.5 py-0.5 border border-gold text-gold">
              {top.tier}
            </div>
            <div className="font-mono text-[0.65rem] tracking-[0.2em] text-gold-dark mb-2">
              {role}
            </div>
            <div className="font-display text-lg text-gold-bright mb-3">{top.champion}</div>
            <div className="flex justify-between items-baseline text-xs mb-1.5">
              <span className="text-gold-muted">win rate</span>
              <span className="font-mono font-medium text-base" style={{ color }}>
                {fmt.pct(top.winRate)}
              </span>
            </div>
            <div className="h-[3px] bg-bg-surface overflow-hidden">
              <div className="h-full" style={{ width: `${top.winRate * 100}%`, background: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
