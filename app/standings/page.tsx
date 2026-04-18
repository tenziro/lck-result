import Link from 'next/link';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { PageHero } from '@/components/layout/PageHero';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { EmptyDataState } from '@/components/ui/EmptyDataState';
import { getTeams, getMatches } from '@/lib/data';
import type { Team } from '@/lib/types';

export default async function StandingsPage() {
  const [teamsData, matchesData] = await Promise.all([getTeams(), getMatches()]);
  const sorted = [...teamsData.teams].sort((a, b) => a.rank - b.rank);

  const playedCount = matchesData.matches.filter((m) => m.status === 'completed' || m.status === 'live').length;
  const maxPower = sorted.length ? Math.max(...sorted.map((t) => t.powerRating)) : 0;
  const minPower = sorted.length ? Math.min(...sorted.map((t) => t.powerRating)) : 0;

  return (
    <>
      <SiteHeader active="Standings" />

      <PageHero
        eyebrow={teamsData.season ? `${teamsData.season} · ${teamsData.patch}` : 'LCK'}
        title="Standings"
        description="LCK 현재 순위. 팀 파워 레이팅은 Oracle's Elixir 히스토리컬 데이터로 계산."
      />

      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          {sorted.length === 0 ? (
            <EmptyDataState />
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                <Kpi label="Teams tracked" value={String(sorted.length)} />
                <Kpi label="Matches played" value={String(playedCount)} />
                <Kpi label="Patch" value={teamsData.patch || '—'} />
                <Kpi label="Playoff cutoff" value="top 6" />
              </div>

          {/* Full standings table */}
          <div className="hex-frame p-0 overflow-hidden mb-14">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gold-soft">
                  <Th>#</Th>
                  <Th>Team</Th>
                  <Th>W-L</Th>
                  <Th>Win%</Th>
                  <Th>Streak</Th>
                  <Th>Power rating</Th>
                  <Th className="text-right">Next match</Th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((t) => (
                  <StandingsRow key={t.id} team={t} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Power rating bars */}
          <div className="mb-6">
            <div className="eyebrow mb-2">Oracle&apos;s Elixir based</div>
            <h2>팀 파워 레이팅</h2>
            <p className="text-gold-muted text-sm mt-2 max-w-xl">
              최근 30경기의 골드 격차, KDA, 오브젝트 컨트롤, 메타 적응도를 종합한 지표.
              1500이 기준선이며, 단일 베스트 스플릿 팀의 역대 최고치는 약 1950입니다.
            </p>
          </div>

          <div className="hex-frame-plain">
            <div className="space-y-3">
              {sorted.map((t) => {
                const range = maxPower - minPower;
                const pct = range > 0 ? ((t.powerRating - minPower) / range) * 100 : 50;
                return (
                  <div key={t.id} className="grid grid-cols-[120px_1fr_80px] items-center gap-4">
                    <div className="flex items-center gap-2">
                      <TeamCrest color={t.color} code={t.logo} size="sm" />
                      <span className="text-sm text-gold-bright">{t.nameKo}</span>
                    </div>
                    <div className="h-2 bg-bg-surface relative">
                      <div
                        className="absolute left-0 top-0 h-full"
                        style={{
                          width: `${Math.max(pct, 2)}%`,
                          background: `linear-gradient(90deg, ${t.color}99, ${t.color})`,
                        }}
                      />
                    </div>
                    <span className="font-mono text-sm text-gold-bright text-right">
                      {t.powerRating}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
            </>
          )}
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      className={`font-mono text-[0.7rem] tracking-[0.15em] uppercase text-gold-dark text-left px-4 py-3 font-normal ${className ?? ''}`}
    >
      {children}
    </th>
  );
}

function StandingsRow({ team }: { team: Team }) {
  const winRate = team.record.wins / (team.record.wins + team.record.losses);
  const streakClass = team.streak.startsWith('W') ? 'text-hex-teal' : 'text-accent-danger';

  return (
    <tr className="border-b border-dim last:border-b-0 hover:bg-bg-tertiary transition-colors">
      <td className="px-4 py-3 font-mono text-gold">{team.rank}</td>
      <td className="px-4 py-3">
        <Link href={`/teams/${team.id}`} className="flex items-center gap-3">
          <TeamCrest color={team.color} code={team.logo} size="sm" />
          <div>
            <div className="text-gold-bright">{team.nameKo}</div>
            <div className="font-mono text-[0.7rem] text-gold-dark">{team.name}</div>
          </div>
        </Link>
      </td>
      <td className="px-4 py-3 font-mono text-gold">
        {team.record.wins}-{team.record.losses}
      </td>
      <td className="px-4 py-3 font-mono text-gold">{(winRate * 100).toFixed(1)}%</td>
      <td className="px-4 py-3">
        <span className={`font-mono text-[0.72rem] px-1.5 py-0.5 border border-current ${streakClass}`}>
          {team.streak}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="font-mono text-sm text-gold-bright">{team.powerRating}</div>
          <div className="h-1 w-16 bg-bg-surface overflow-hidden">
            <div className="h-full" style={{ width: `${(team.powerRating / 2000) * 100}%`, background: team.color }} />
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-right text-gold-muted text-sm">—</td>
    </tr>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="px-5 py-4 bg-bg-primary border border-dim">
      <div className="eyebrow mb-2">{label}</div>
      <div className="font-display text-2xl text-gold-bright">
        {value}
        {sub && <span className="text-gold-muted text-base ml-1">{sub}</span>}
      </div>
    </div>
  );
}
