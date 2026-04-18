import Link from 'next/link';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { PageHero } from '@/components/layout/PageHero';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { getTeams } from '@/lib/data';
import { getOraclePlayers, oracleTeamToId, playerSlug } from '@/lib/oracle';
import { fmt } from '@/lib/utils/cn';

const ROLE_ORDER = ['top', 'jng', 'mid', 'bot', 'sup'];

export default async function PlayersPage() {
  const [teamsData, players] = await Promise.all([
    getTeams(),
    Promise.resolve(getOraclePlayers()),
  ]);
  const teamById = Object.fromEntries(teamsData.teams.map((t) => [t.id, t]));

  if (players.length === 0) {
    return <NoCacheState />;
  }

  // Group by role
  const byRole = ROLE_ORDER.reduce<Record<string, typeof players>>((acc, r) => {
    acc[r] = players
      .filter((p) => p.position === r)
      .sort((a, b) => b.avgKDA - a.avgKDA);
    return acc;
  }, {});

  return (
    <>
      <SiteHeader active="Players" />

      <PageHero
        eyebrow={`Oracle's Elixir · ${players.length} players tracked`}
        title="Players"
        description="선수별 평균 KDA, CS, 골드, DPM, 비전스코어를 라인별로 정렬해서 보여줘요. 클릭하면 개별 챔피언 풀과 경기별 기록을 볼 수 있어요."
      />

      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          {ROLE_ORDER.map((role) => {
            const rolePlayers = byRole[role];
            if (!rolePlayers || rolePlayers.length === 0) return null;
            return (
              <div key={role} className="mb-12">
                <div className="flex items-baseline gap-4 mb-4">
                  <h2 className="uppercase">{role === 'jng' ? 'JUNGLE' : role === 'sup' ? 'SUPPORT' : role}</h2>
                  <span className="text-gold-dark text-sm font-mono">{rolePlayers.length} players</span>
                </div>
                <div className="hex-frame-plain p-0 overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="border-b border-gold-soft">
                        <Th>Player</Th>
                        <Th>Team</Th>
                        <Th center>Games</Th>
                        <Th center>Win%</Th>
                        <Th center>KDA</Th>
                        <Th center>CS</Th>
                        <Th center>Gold</Th>
                        <Th center>DPM</Th>
                        <Th center>VS</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {rolePlayers.map((p) => {
                        const teamId = oracleTeamToId(p.team);
                        const team = teamById[teamId];
                        return (
                          <tr key={p.id} className="border-b border-dim last:border-b-0 hover:bg-bg-tertiary transition-colors">
                            <td className="px-4 py-3">
                              <Link href={`/players/${playerSlug(p)}`} className="font-display text-gold-bright hover:text-gold">
                                {p.name}
                              </Link>
                            </td>
                            <td className="px-4 py-3">
                              {team ? (
                                <div className="flex items-center gap-2">
                                  <TeamCrest color={team.color} code={team.logo} size="sm" />
                                  <span className="text-sm text-gold">{team.nameKo}</span>
                                </div>
                              ) : (
                                <span className="text-sm text-gold-muted">{p.team}</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center font-mono text-sm text-gold">{p.games}</td>
                            <td className="px-4 py-3 text-center font-mono text-sm text-gold">{fmt.pct(p.winrate)}</td>
                            <KdaCell kda={p.avgKDA} />
                            <td className="px-4 py-3 text-center font-mono text-sm text-gold">{p.avgCs}</td>
                            <td className="px-4 py-3 text-center font-mono text-sm text-gold">{fmt.gold(p.avgGold)}</td>
                            <td className="px-4 py-3 text-center font-mono text-sm text-gold">{p.avgDpm}</td>
                            <td className="px-4 py-3 text-center font-mono text-sm text-gold">{p.avgVisionscore}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

function Th({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return (
    <th className={`font-mono text-[0.7rem] tracking-[0.15em] uppercase text-gold-dark px-4 py-3 font-normal ${center ? 'text-center' : 'text-left'}`}>
      {children}
    </th>
  );
}

function KdaCell({ kda }: { kda: number }) {
  const color = kda >= 5 ? 'text-hex-teal' : kda >= 3 ? 'text-gold-bright' : kda >= 2 ? 'text-gold' : 'text-accent-danger';
  return (
    <td className={`px-4 py-3 text-center font-mono text-sm font-medium ${color}`}>
      {kda.toFixed(2)}
    </td>
  );
}

function NoCacheState() {
  return (
    <>
      <SiteHeader active="Players" />
      <PageHero
        eyebrow="Players · Oracle's Elixir"
        title="선수 데이터가 없습니다"
        description="Oracle's Elixir CSV를 먼저 인제스트해야 해요. 터미널에서 아래 명령을 실행하세요."
      />
      <section className="py-12">
        <div className="max-w-[700px] mx-auto px-8">
          <div className="hex-frame font-mono text-sm">
            <div className="text-gold-dark mb-1"># from the project root</div>
            <div className="text-gold-bright">npm run sync-oracle</div>
            <div className="text-gold-dark mt-3 mb-1"># or with a custom CSV</div>
            <div className="text-gold-bright">node scripts/sync-oracle.js --csv ./my-data.csv</div>
          </div>
          <p className="mt-6 text-gold-muted text-sm">
            인제스트가 끝나면 <code className="font-mono text-gold">lib/oracle-cache.json</code>{' '}
            파일이 생성되고, 이 페이지에 선수 데이터가 나타납니다.
          </p>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
