import Link from 'next/link';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { HexOrnament } from '@/components/icons/HexLogo';
import { LiveMatchCard } from '@/components/dashboard/LiveMatchCard';
import { StandingsPreview } from '@/components/dashboard/StandingsPreview';
import { RecentMatches } from '@/components/dashboard/RecentMatches';
import { MetaSnapshot } from '@/components/dashboard/MetaSnapshot';
import { getTeams, getMatches, getLiveGame, getMeta } from '@/lib/data';

export default async function HomePage() {
  const [teamsData, matchesData, liveGame, metaData] = await Promise.all([
    getTeams(),
    getMatches(),
    getLiveGame(),
    getMeta(),
  ]);

  const teamById = Object.fromEntries(teamsData.teams.map((t) => [t.id, t]));
  const topStandings = [...teamsData.teams].sort((a, b) => a.rank - b.rank).slice(0, 5);
  const recentMatches = matchesData.matches.filter((m) => m.status === 'completed').slice(0, 4);

  const liveMatch = liveGame
    ? matchesData.matches.find((m) => m.id === liveGame.matchId)
    : undefined;

  return (
    <>
      <SiteHeader active="Dashboard" />

      {/* Hero */}
      <section className="relative py-20 overflow-hidden border-b border-gold-soft">
        <div
          className="absolute inset-0 pointer-events-none bg-hex-grid"
          style={{
            backgroundSize: '60px 60px',
            maskImage: 'radial-gradient(ellipse at center, black 0%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 0%, transparent 70%)',
          }}
        />
        <div className="relative max-w-[1280px] mx-auto px-8 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] items-center gap-12">
          <div>
            <div className="eyebrow mb-5">
              {teamsData.season ? `${teamsData.season} · Season 2026` : 'LCK · Season 2026'}
              {metaData.patch && ` · Patch ${metaData.patch}`}
            </div>
            <h1 className="text-5xl md:text-6xl leading-[1.05] mb-6 font-semibold">
              소환사의 협곡,<br />
              <span className="text-gold">데이터로 읽는다.</span>
            </h1>
            <p className="text-lg text-gold-muted max-w-[520px] mb-8 leading-relaxed">
              LCK 경기 결과, 팀 파워 레이팅, 챔피언 매치업, 라이브 게임의 터닝 포인트까지 —
              Riot 공식 API와 Oracle&apos;s Elixir 히스토리컬 데이터를 하나의 분석 레이어로.
            </p>
            <div className="flex gap-4 mb-12">
              <Link href="/live" className="btn-primary">
                <span className="w-2 h-2 bg-current rounded-full" />
                라이브 분석 보기
              </Link>
              <Link href="/meta" className="btn">
                {metaData.patch ? `패치 ${metaData.patch} 메타` : '패치 메타'}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-8 pt-8 border-t border-dim max-w-[520px]">
              <HeroStat label="Teams tracked" value={String(teamsData.teams.length || '—')} />
              <HeroStat label="Patch" value={metaData.patch || '—'} />
              <HeroStat
                label="Matches analyzed"
                value={metaData.sampleSize > 0 ? metaData.sampleSize.toLocaleString() : '—'}
              />
            </div>
          </div>

          <div className="hidden lg:flex justify-center relative">
            <div className="animate-float">
              <HexOrnament size={240} />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/riot-symbol.svg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 m-auto w-16 h-16 opacity-20 pointer-events-none"
              style={{ filter: 'brightness(0) invert(1)' }}
            />
          </div>
        </div>
      </section>

      {/* Live match */}
      {liveGame && liveMatch && teamById[liveMatch.teamA.id] && teamById[liveMatch.teamB.id] && (
        <section className="py-12">
          <div className="max-w-[1280px] mx-auto px-8">
            <SectionHead
              eyebrow="● Live now"
              title="오늘의 매치"
              link={{ href: '/live', label: '전체 라이브 분석 →' }}
              gold
            />
            <LiveMatchCard
              match={liveMatch}
              live={liveGame}
              teamA={teamById[liveMatch.teamA.id]!}
              teamB={teamById[liveMatch.teamB.id]!}
            />
          </div>
        </section>
      )}

      {/* Split: standings + recent */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <SectionHead
              eyebrow="Spring split"
              title="Standings"
              link={{ href: '/standings', label: '더 보기 →' }}
            />
            <div className="hex-frame-plain">
              <StandingsPreview teams={topStandings} />
            </div>
          </div>

          <div>
            <SectionHead
              eyebrow="Recent results"
              title="최근 경기"
              link={{ href: '/schedule', label: '일정 →' }}
            />
            <RecentMatches matches={recentMatches} teamById={teamById} />
          </div>
        </div>
      </section>

      {/* Meta snapshot */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          <SectionHead
            eyebrow={`Patch ${metaData.patch} · Oracle's Elixir`}
            title="챔피언 메타 스냅샷"
            link={{ href: '/meta', label: '전체 티어리스트 →' }}
          />
          <MetaSnapshot meta={metaData} />
        </div>
      </section>

      {/* Features */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8 pt-8 border-t border-dim">
          <div className="mb-10">
            <div className="eyebrow mb-2">What we track</div>
            <h2>분석 레이어</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <FeatureCard
              title="Schedule & Results"
              desc="날짜별 LCK 경기 결과 조회. 팀 alias 정규화 (한화, HLE, SKT T1 등 자동 매핑)."
            />
            <FeatureCard
              title="Live Turning Points"
              desc="Live timeline 기반 turning point 추정. 골드 스윙, 오브젝트, 한타 결과를 실시간으로."
            />
            <FeatureCard
              title="Power Rating"
              desc="Oracle's Elixir 히스토리컬 데이터 기반 팀별 파워 레이팅과 챔피언 매치업/시너지 계산."
            />
            <FeatureCard
              title="Patch Meta"
              desc="패치별 메타 변화, 챔피언 승률/픽률/밴률, 라인별 티어리스트."
            />
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

function HeroStat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="eyebrow text-[0.65rem]">{label}</span>
      <span className="font-display text-2xl text-gold-bright font-medium">
        {value}
        {sub && <span className="text-gold-muted text-lg ml-1">{sub}</span>}
      </span>
    </div>
  );
}

function SectionHead({
  eyebrow,
  title,
  link,
  gold,
}: {
  eyebrow: string;
  title: string;
  link?: { href: string; label: string };
  gold?: boolean;
}) {
  return (
    <div className="flex items-end justify-between mb-6">
      <div>
        <div className={gold ? 'eyebrow-gold mb-1' : 'eyebrow mb-1'}>{eyebrow}</div>
        <h2>{title}</h2>
      </div>
      {link && (
        <Link href={link.href} className="text-gold font-mono text-xs">
          {link.label}
        </Link>
      )}
    </div>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="p-7 bg-bg-primary border border-dim hover:border-gold-soft transition-colors">
      <div className="w-12 h-12 flex items-center justify-center border border-gold bg-bg-deep mb-5 rotate-45">
        <div className="-rotate-45 w-4 h-4 bg-gold" />
      </div>
      <h3 className="text-base text-gold-bright mb-2 tracking-wide">{title}</h3>
      <p className="text-sm text-gold-muted leading-relaxed">{desc}</p>
    </div>
  );
}
