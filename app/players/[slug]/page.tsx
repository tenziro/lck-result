import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { PlayerAvatar } from '@/components/ui/PlayerAvatar';
import { getTeams } from '@/lib/data';
import { getOraclePlayer, getOraclePlayers, oracleTeamToId, playerSlug, readOracleCache } from '@/lib/oracle';
import { fmt } from '@/lib/utils/cn';

export async function generateStaticParams() {
  const players = getOraclePlayers();
  return players.map((p) => ({ slug: playerSlug(p) }));
}

export default async function PlayerDetailPage({ params }: { params: { slug: string } }) {
  const [player, teamsData] = await Promise.all([
    Promise.resolve(getOraclePlayer(params.slug)),
    getTeams(),
  ]);

  if (!player) notFound();

  const cache = readOracleCache();
  const teamById = Object.fromEntries(teamsData.teams.map((t) => [t.id, t]));
  const team = teamById[oracleTeamToId(player.team)];

  type Appearance = {
    game: NonNullable<ReturnType<typeof readOracleCache>>['games'][string];
    appearance: { name: string; position: string; champion: string; kda: [number, number, number]; cs: number; gold: number; dpm: number; visionscore: number };
    side: 'blue' | 'red';
    won: boolean;
  };

  // Gather every game this player appeared in
  const gameAppearances: Appearance[] = cache
    ? Object.values(cache.games)
        .flatMap<Appearance>((g) => {
          const bluePlayer = g.blue.players.find((p) => p.name === player.name);
          if (bluePlayer) return [{ game: g, appearance: bluePlayer, side: 'blue', won: g.blue.win }];
          const redPlayer = g.red.players.find((p) => p.name === player.name);
          if (redPlayer)  return [{ game: g, appearance: redPlayer,  side: 'red',  won: g.red.win  }];
          return [];
        })
        .sort((a, b) => b.game.date.localeCompare(a.game.date))
    : [];

  const roleLabel = player.position === 'jng' ? 'JUNGLE' : player.position === 'sup' ? 'SUPPORT' : player.position.toUpperCase();
  const accentColor = team?.color ?? '#c8aa6e';

  return (
    <>
      <SiteHeader active="Players" />

      {/* Hero */}
      <section
        className="py-16 border-b border-gold-soft relative overflow-hidden"
        style={{
          backgroundImage: `radial-gradient(ellipse at 30% 40%, ${accentColor}22 0%, transparent 50%),
                            radial-gradient(ellipse at 50% 0%, rgba(200, 170, 110, 0.08) 0%, transparent 60%)`,
        }}
      >
        <div className="max-w-[1280px] mx-auto px-8">
          <Link href="/players" className="eyebrow mb-8 inline-block hover:text-gold">
            ← Players
          </Link>
          <div className="flex items-center gap-8">
            <PlayerAvatar
              name={player.name}
              teamColor={accentColor}
              champion={player.championPool[0]?.champion}
              size="xl"
            />
            <div className="flex-1">
              <div className="eyebrow mb-3">
                {roleLabel} · {team?.nameKo ?? player.team}
              </div>
              <h1 className="text-5xl mb-3">{player.name}</h1>
              <div className="flex items-center gap-5 text-gold-muted text-sm flex-wrap">
                <span>
                  <span className="font-mono text-gold-bright">{player.games}</span> games
                </span>
                <span className="text-gold-dark">·</span>
                <span>
                  Win rate{' '}
                  <span className={`font-mono ${player.winrate >= 0.5 ? 'text-hex-teal' : 'text-accent-danger'}`}>
                    {fmt.pct(player.winrate)}
                  </span>
                </span>
                <span className="text-gold-dark">·</span>
                <span>
                  KDA <span className="font-mono text-gold-bright">{player.avgKDA.toFixed(2)}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          <div className="eyebrow mb-2">Averages</div>
          <h2 className="mb-6">평균 스탯</h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <Stat label="Games" value={String(player.games)} />
            <Stat label="Win rate" value={fmt.pct(player.winrate)} tint={player.winrate >= 0.5 ? 'teal' : 'red'} />
            <Stat label="KDA" value={player.avgKDA.toFixed(2)} />
            <Stat label="CS" value={String(player.avgCs)} />
            <Stat label="Gold" value={fmt.gold(player.avgGold)} />
            <Stat label="DPM" value={String(player.avgDpm)} />
          </div>
        </div>
      </section>

      {/* Champion pool */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <div className="eyebrow mb-2">Most played</div>
            <h2 className="mb-6">챔피언 풀</h2>

            <div className="space-y-2">
              {player.championPool.length === 0 && (
                <div className="text-gold-muted text-sm">데이터가 부족합니다.</div>
              )}
              {player.championPool.map((c) => {
                const pickShare = player.games > 0 ? c.games / player.games : 0;
                return (
                  <div
                    key={c.champion}
                    className="grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3 bg-bg-primary border border-dim"
                  >
                    <div>
                      <div className="font-display text-gold-bright mb-1.5">{c.champion}</div>
                      <div className="h-1 bg-bg-surface overflow-hidden">
                        <div
                          className="h-full"
                          style={{ width: `${pickShare * 100}%`, background: accentColor }}
                        />
                      </div>
                    </div>
                    <div className="font-mono text-sm text-gold text-right">
                      {c.games} <span className="text-gold-dark">games</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="eyebrow mb-2">Combat / vision</div>
            <h2 className="mb-6">세부 스탯</h2>

            <div className="hex-frame-plain space-y-3 text-sm">
              <StatRow label="Total kills" value={player.kills} />
              <StatRow label="Total deaths" value={player.deaths} />
              <StatRow label="Total assists" value={player.assists} />
              <div className="gold-divider !my-3" />
              <StatRow label="Avg vision score" value={player.avgVisionscore} />
              <StatRow label="Avg damage / min" value={player.avgDpm} />
              <StatRow label="Avg CS / game" value={player.avgCs} />
              <StatRow label="Avg gold / game" value={fmt.gold(player.avgGold)} />
            </div>
          </div>
        </div>
      </section>

      {/* Game log */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          <div className="eyebrow mb-2">Game log</div>
          <h2 className="mb-6">경기별 기록</h2>

          {gameAppearances.length === 0 ? (
            <div className="text-gold-muted text-sm">경기 기록이 없습니다.</div>
          ) : (
            <div className="hex-frame-plain p-0 overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-gold-soft">
                    <Th>Date</Th>
                    <Th>Game</Th>
                    <Th>Champion</Th>
                    <Th>Side</Th>
                    <Th center>KDA</Th>
                    <Th center>CS</Th>
                    <Th center>DPM</Th>
                    <Th center>Result</Th>
                  </tr>
                </thead>
                <tbody>
                  {gameAppearances.map(({ game, appearance, side, won }) => (
                    <tr key={game.gameid} className="border-b border-dim last:border-b-0 hover:bg-bg-tertiary">
                      <td className="px-4 py-2.5 font-mono text-xs text-gold-dark">{game.date}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-gold-muted">{game.gameid}</td>
                      <td className="px-4 py-2.5 text-gold">{appearance.champion}</td>
                      <td className="px-4 py-2.5 text-xs">
                        <span
                          className={`font-mono uppercase px-2 py-0.5 border ${
                            side === 'blue' ? 'text-[#378add] border-[#378add]' : 'text-accent-red border-accent-red'
                          }`}
                        >
                          {side}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-center font-mono text-sm text-gold-bright">
                        {appearance.kda[0]}/{appearance.kda[1]}/{appearance.kda[2]}
                      </td>
                      <td className="px-4 py-2.5 text-center font-mono text-sm text-gold">{appearance.cs}</td>
                      <td className="px-4 py-2.5 text-center font-mono text-sm text-gold">{appearance.dpm}</td>
                      <td className="px-4 py-2.5 text-center">
                        <span
                          className={`font-mono text-xs px-2 py-0.5 border ${
                            won ? 'text-hex-teal border-hex-teal' : 'text-accent-danger border-accent-danger'
                          }`}
                        >
                          {won ? 'W' : 'L'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

function Stat({ label, value, tint }: { label: string; value: string; tint?: 'teal' | 'red' }) {
  const color = tint === 'teal' ? 'text-hex-teal' : tint === 'red' ? 'text-accent-danger' : 'text-gold-bright';
  return (
    <div className="px-4 py-4 bg-bg-primary border border-dim text-center">
      <div className="eyebrow mb-2">{label}</div>
      <div className={`font-display text-2xl ${color}`}>{value}</div>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between items-baseline py-1.5">
      <span className="text-gold-muted">{label}</span>
      <span className="font-mono text-gold-bright">{value}</span>
    </div>
  );
}

function Th({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return (
    <th className={`font-mono text-[0.7rem] tracking-[0.15em] uppercase text-gold-dark px-4 py-3 font-normal ${center ? 'text-center' : 'text-left'}`}>
      {children}
    </th>
  );
}
