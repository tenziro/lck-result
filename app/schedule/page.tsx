import Link from 'next/link';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { PageHero } from '@/components/layout/PageHero';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { EmptyDataState } from '@/components/ui/EmptyDataState';
import { getMatches, getTeams } from '@/lib/data';
import type { Match, Team } from '@/lib/types';

export default async function SchedulePage() {
  const [matchesData, teamsData] = await Promise.all([getMatches(), getTeams()]);
  const teamById = Object.fromEntries(teamsData.teams.map((t) => [t.id, t]));

  // Group by date, ordered descending
  const byDate = new Map<string, Match[]>();
  for (const m of matchesData.matches) {
    const list = byDate.get(m.date) ?? [];
    list.push(m);
    byDate.set(m.date, list);
  }
  const dates = Array.from(byDate.keys()).sort().reverse();

  return (
    <>
      <SiteHeader active="Schedule" />

      <PageHero
        eyebrow="LCK · 2026 spring"
        title="Schedule"
        description="날짜별 LCK 경기 결과와 일정. Riot 공식 LoL Esports API의 getSchedule 엔드포인트 기반."
      />

      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          {matchesData.matches.length === 0 ? (
            <EmptyDataState />
          ) : (
            <>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            <Kpi label="Total matches" value={matchesData.matches.length} />
            <Kpi
              label="Completed"
              value={matchesData.matches.filter((m) => m.status === 'completed').length}
            />
            <Kpi
              label="Upcoming"
              value={matchesData.matches.filter((m) => m.status === 'upcoming').length}
            />
            <Kpi
              label="Live"
              value={matchesData.matches.filter((m) => m.status === 'live').length}
              accent
            />
          </div>

          <div className="gold-divider" />

          {dates.map((date) => (
            <div key={date} className="mb-10">
              <div className="flex items-baseline gap-4 mb-4">
                <h2 className="font-mono text-xl tracking-wider">{date}</h2>
                <span className="text-gold-dark text-sm">{formatDateKo(date)}</span>
              </div>
              <div className="space-y-2">
                {byDate.get(date)!.map((m) => (
                  <MatchRow key={m.id} match={m} teamById={teamById} />
                ))}
              </div>
            </div>
          ))}
            </>
          )}
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

function Kpi({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="px-5 py-4 bg-bg-primary border border-dim">
      <div className="eyebrow mb-2">{label}</div>
      <div
        className={`font-display text-3xl font-medium ${
          accent ? 'text-accent-danger' : 'text-gold-bright'
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function MatchRow({ match, teamById }: { match: Match; teamById: Record<string, Team> }) {
  const A = teamById[match.teamA.id];
  const B = teamById[match.teamB.id];
  if (!A || !B) return null;

  const aWon = match.teamA.score > match.teamB.score;
  const isCompleted = match.status === 'completed';
  const isLive = match.status === 'live';

  return (
    <Link
      href={`/schedule/${match.id}`}
      id={match.id}
      className={`grid grid-cols-[80px_1fr_auto_1fr_120px] items-center gap-4 px-5 py-4 border transition-colors
        ${isLive ? 'bg-accent-danger/5 border-accent-danger/40 hover:bg-accent-danger/10' : 'bg-bg-primary border-dim hover:border-gold-soft'}`}
    >
      <div className="font-mono text-sm">
        <div className="text-gold-bright">{match.time}</div>
        <div className="text-gold-dark text-[0.7rem] mt-1 tracking-wider">{match.blockName}</div>
      </div>

      <div className="flex items-center gap-3">
        <TeamCrest color={A.color} code={A.logo} size="md" />
        <div>
          <div className={isCompleted && !aWon ? 'text-gold-muted' : 'text-gold-bright'}>
            {A.nameKo}
          </div>
          <div className="font-mono text-[0.7rem] text-gold-dark">
            {A.record.wins}-{A.record.losses}
          </div>
        </div>
      </div>

      <div className="text-center px-6">
        {isLive ? (
          <div className="flex items-center gap-2 justify-center">
            <span className="w-[7px] h-[7px] bg-accent-danger rounded-full animate-pulse-red" />
            <span className="font-mono text-xs text-accent-danger tracking-wider">LIVE</span>
          </div>
        ) : match.status === 'upcoming' ? (
          <span className="font-mono text-xs text-gold-dark tracking-widest">VS</span>
        ) : null}

        {isCompleted || isLive ? (
          <div className="font-display text-2xl font-semibold mt-1">
            <span className={aWon ? 'text-gold-bright' : 'text-gold-muted'}>
              {match.teamA.score}
            </span>
            <span className="text-gold-dark mx-2">—</span>
            <span className={!aWon ? 'text-gold-bright' : 'text-gold-muted'}>
              {match.teamB.score}
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-3 flex-row-reverse text-right">
        <TeamCrest color={B.color} code={B.logo} size="md" />
        <div>
          <div className={isCompleted && aWon ? 'text-gold-muted' : 'text-gold-bright'}>
            {B.nameKo}
          </div>
          <div className="font-mono text-[0.7rem] text-gold-dark">
            {B.record.wins}-{B.record.losses}
          </div>
        </div>
      </div>

      <div className="text-right">
        <span className="font-mono text-[0.7rem] text-gold-dark tracking-wider">
          BO{match.bestOf}
        </span>
        {isLive && (
          <span className="block text-gold text-xs mt-1">
            분석 보기 →
          </span>
        )}
      </div>
    </Link>
  );
}

function formatDateKo(date: string): string {
  const d = new Date(date);
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${days[d.getDay()]}요일`;
}
