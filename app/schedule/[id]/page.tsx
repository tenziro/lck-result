import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { getMatches, getTeams } from '@/lib/data';
import { fmt } from '@/lib/utils/cn';
import type { Game } from '@/lib/types';

export async function generateStaticParams() {
  const { matches } = await getMatches();
  return matches.map((m) => ({ id: m.id }));
}

export default async function MatchReportPage({ params }: { params: { id: string } }) {
  const [matchesData, teamsData] = await Promise.all([getMatches(), getTeams()]);
  const match = matchesData.matches.find((m) => m.id === params.id);
  if (!match) notFound();

  const teamById = Object.fromEntries(teamsData.teams.map((t) => [t.id, t]));
  const A = teamById[match.teamA.id]!;
  const B = teamById[match.teamB.id]!;
  const aWon = match.teamA.score > match.teamB.score;
  const isCompleted = match.status === 'completed';
  const isLive = match.status === 'live';

  return (
    <>
      <SiteHeader active="Schedule" />

      {/* Hero */}
      <section
        className="py-16 border-b border-gold-soft relative overflow-hidden"
        style={{
          backgroundImage: `radial-gradient(ellipse at 20% 50%, ${A.color}22 0%, transparent 40%),
                            radial-gradient(ellipse at 80% 50%, ${B.color}22 0%, transparent 40%),
                            radial-gradient(ellipse at 50% 0%, rgba(200, 170, 110, 0.08) 0%, transparent 60%)`,
        }}
      >
        <div className="max-w-[1280px] mx-auto px-8">
          <Link href="/schedule" className="eyebrow mb-8 inline-block hover:text-gold">
            ← Schedule
          </Link>

          <div className="flex items-center justify-between gap-8">
            <div className="flex items-center gap-5 flex-1">
              <TeamCrest color={A.color} code={A.logo} size="xl" className="!w-24 !h-24 !text-2xl" />
              <div>
                <div className="eyebrow mb-2">Team A · {A.name}</div>
                <h1 className="text-4xl">{A.nameKo}</h1>
                <div className="font-mono text-gold-muted text-sm mt-2">
                  {A.record.wins}-{A.record.losses} · rank #{A.rank}
                </div>
              </div>
            </div>

            <div className="text-center flex-shrink-0">
              <div className="eyebrow mb-3">
                {isLive ? '● LIVE' : isCompleted ? `COMPLETE · BO${match.bestOf}` : `UPCOMING · BO${match.bestOf}`}
              </div>
              <div className="font-display text-6xl font-semibold mb-2 whitespace-nowrap">
                <span className={aWon ? 'text-gold-bright' : 'text-gold-muted'}>{match.teamA.score}</span>
                <span className="text-gold-dark mx-3">—</span>
                <span className={!aWon ? 'text-gold-bright' : 'text-gold-muted'}>{match.teamB.score}</span>
              </div>
              <div className="font-mono text-[0.7rem] text-gold-dark tracking-widest">
                {match.date} · {match.time} · {match.venue}
              </div>
            </div>

            <div className="flex items-center gap-5 flex-1 flex-row-reverse text-right">
              <TeamCrest color={B.color} code={B.logo} size="xl" className="!w-24 !h-24 !text-2xl" />
              <div>
                <div className="eyebrow mb-2">Team B · {B.name}</div>
                <h1 className="text-4xl">{B.nameKo}</h1>
                <div className="font-mono text-gold-muted text-sm mt-2">
                  {B.record.wins}-{B.record.losses} · rank #{B.rank}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Game-by-game breakdown */}
      {match.games && match.games.length > 0 && (
        <section className="py-12">
          <div className="max-w-[1280px] mx-auto px-8">
            <div className="eyebrow mb-2">Per-game breakdown</div>
            <h2 className="mb-8">세트별 결과</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {match.games.map((g) => (
                <GameCard key={g.game} game={g} A={A} B={B} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Head-to-head */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          <div className="eyebrow mb-2">Head-to-head</div>
          <h2 className="mb-8">양 팀 비교</h2>

          <div className="hex-frame p-0 overflow-hidden">
            <ComparisonRow label="Rank" a={`#${A.rank}`} b={`#${B.rank}`} betterA={A.rank < B.rank} />
            <ComparisonRow
              label="Record"
              a={`${A.record.wins}-${A.record.losses}`}
              b={`${B.record.wins}-${B.record.losses}`}
              betterA={A.record.wins > B.record.wins}
            />
            <ComparisonRow
              label="Win rate"
              a={fmt.pct(A.record.wins / (A.record.wins + A.record.losses))}
              b={fmt.pct(B.record.wins / (B.record.wins + B.record.losses))}
              betterA={A.record.wins / (A.record.wins + A.record.losses) > B.record.wins / (B.record.wins + B.record.losses)}
            />
            <ComparisonRow
              label="Power rating"
              a={`${A.powerRating}`}
              b={`${B.powerRating}`}
              betterA={A.powerRating > B.powerRating}
            />
            <ComparisonRow
              label="Current streak"
              a={A.streak}
              b={B.streak}
              betterA={A.streak.startsWith('W') && !B.streak.startsWith('W')}
              tintBySide
            />
          </div>
        </div>
      </section>

      {/* Rosters */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          <div className="eyebrow mb-2">Expected lineups</div>
          <h2 className="mb-8">라인업</h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RosterBox team={A} />
            <RosterBox team={B} />
          </div>
        </div>
      </section>

      {/* Live link */}
      {isLive && (
        <section className="pb-16">
          <div className="max-w-[1280px] mx-auto px-8">
            <Link
              href="/live"
              className="block p-6 border border-accent-danger/40 bg-accent-danger/5 text-center hover:bg-accent-danger/10 transition-colors"
            >
              <div className="flex items-center justify-center gap-3 mb-2">
                <span className="w-2 h-2 bg-accent-danger rounded-full animate-pulse-red" />
                <span className="font-display text-gold-bright tracking-wider">LIVE NOW</span>
              </div>
              <div className="text-gold-muted text-sm">
                골드 흐름, 터닝 포인트, 참가자 스탯을 실시간으로 보기 →
              </div>
            </Link>
          </div>
        </section>
      )}

      <SiteFooter />
    </>
  );
}

function GameCard({ game, A, B }: { game: Game; A: { id: string; logo: string; color: string; nameKo: string }; B: { id: string; logo: string; color: string; nameKo: string } }) {
  const winner = game.winner === A.id ? A : B;
  return (
    <div className="bg-bg-primary border border-dim p-5 hover:border-gold-soft transition-colors">
      <div className="flex justify-between items-baseline mb-4">
        <span className="font-display text-lg">Game {game.game}</span>
        <span className="font-mono text-xs text-gold-dark">{fmt.time(game.duration)}</span>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <TeamCrest color={winner.color} code={winner.logo} size="sm" />
        <span className="text-gold-bright font-medium">{winner.nameKo} 승리</span>
      </div>

      <div className="pt-3 border-t border-dim flex justify-between items-baseline">
        <span className="eyebrow">Kills</span>
        <span className="font-mono text-gold-bright">
          {game.kills[0]} <span className="text-gold-dark">—</span> {game.kills[1]}
        </span>
      </div>
    </div>
  );
}

function ComparisonRow({
  label,
  a,
  b,
  betterA,
  tintBySide,
}: {
  label: string;
  a: string;
  b: string;
  betterA: boolean;
  tintBySide?: boolean;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-3 border-b border-dim last:border-b-0">
      <div className={`text-right font-mono ${betterA ? 'text-gold-bright font-medium' : 'text-gold-muted'}`}>
        {a}
      </div>
      <div className="eyebrow px-4 whitespace-nowrap">{label}</div>
      <div className={`font-mono ${!betterA ? 'text-gold-bright font-medium' : 'text-gold-muted'}`}>
        {b}
      </div>
    </div>
  );
}

function RosterBox({ team }: { team: { id: string; color: string; logo: string; nameKo: string; roster: { role: string; name: string; champion: string }[] } }) {
  return (
    <div className="hex-frame-plain p-0 overflow-hidden">
      <div className="px-5 py-4 border-b border-dim flex items-center gap-3" style={{ borderColor: `${team.color}44` }}>
        <TeamCrest color={team.color} code={team.logo} size="md" />
        <span className="font-display text-gold-bright">{team.nameKo}</span>
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b border-dim">
            <th className="eyebrow px-4 py-2 text-left font-normal">Role</th>
            <th className="eyebrow px-4 py-2 text-left font-normal">Player</th>
            <th className="eyebrow px-4 py-2 text-left font-normal">Signature pick</th>
          </tr>
        </thead>
        <tbody>
          {team.roster.map((p) => (
            <tr key={p.role} className="border-b border-dim last:border-b-0 hover:bg-bg-tertiary">
              <td className="px-4 py-2.5 font-mono text-[0.7rem] text-gold-dark">{p.role}</td>
              <td className="px-4 py-2.5 text-gold-bright">{p.name}</td>
              <td className="px-4 py-2.5 text-gold">{p.champion}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
