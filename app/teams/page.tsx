import Link from 'next/link';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { PageHero } from '@/components/layout/PageHero';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { EmptyDataState } from '@/components/ui/EmptyDataState';
import { getTeams } from '@/lib/data';

export default async function TeamsPage() {
  const teamsData = await getTeams();
  const teams = [...teamsData.teams].sort((a, b) => a.rank - b.rank);

  return (
    <>
      <SiteHeader active="Teams" />

      <PageHero
        eyebrow="LCK · 2026 spring"
        title="Teams"
        description="LCK 2026 스프링 스플릿 참가 팀과 로스터. 팀 alias는 한/영/구명칭 모두 정규화되어 있어요 (한화 → HLE, SKT T1 → T1)."
      />

      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          {teams.length === 0 ? (
            <EmptyDataState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {teams.map((t) => {
              const streakClass = t.streak.startsWith('W') ? 'text-hex-teal' : 'text-accent-danger';
              const winRate = (t.record.wins + t.record.losses) > 0
                ? t.record.wins / (t.record.wins + t.record.losses)
                : 0;
              return (
                <Link
                  href={`/teams/${t.id}`}
                  key={t.id}
                  className="group relative bg-bg-primary border border-dim hover:border-gold-soft transition-all p-5 hover:-translate-y-1"
                >
                  <div
                    className="absolute top-0 left-0 right-0 h-1"
                    style={{ background: t.color }}
                  />

                  <div className="flex items-start justify-between mb-5">
                    <TeamCrest color={t.color} code={t.logo} size="lg" />
                    <div className="font-mono text-[0.7rem] text-gold-dark tracking-wider">
                      #{t.rank}
                    </div>
                  </div>

                  <div className="font-display text-lg text-gold-bright mb-1">{t.nameKo}</div>
                  <div className="font-mono text-[0.7rem] text-gold-dark mb-5">{t.name}</div>

                  <div className="grid grid-cols-3 gap-3 text-center pt-4 border-t border-dim">
                    <div>
                      <div className="eyebrow text-[0.6rem] mb-1">Record</div>
                      <div className="font-mono text-sm text-gold">
                        {t.record.wins}-{t.record.losses}
                      </div>
                    </div>
                    <div>
                      <div className="eyebrow text-[0.6rem] mb-1">Win%</div>
                      <div className="font-mono text-sm text-gold">
                        {(winRate * 100).toFixed(0)}%
                      </div>
                    </div>
                    <div>
                      <div className="eyebrow text-[0.6rem] mb-1">Streak</div>
                      <div className={`font-mono text-sm ${streakClass}`}>{t.streak}</div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
          )}
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
