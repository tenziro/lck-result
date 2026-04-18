import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { PageHero } from '@/components/layout/PageHero';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { GoldChart } from '@/components/live/GoldChart';
import { getLiveGame, getMatches, getTeams } from '@/lib/data';
import { fmt } from '@/lib/utils/cn';
import type { Role, TurningPoint } from '@/lib/types';

const ROLE_ORDER: Role[] = ['TOP', 'JUNGLE', 'MID', 'BOT', 'SUPPORT'];

export const revalidate = 10; // ISR: refresh every 10s

export default async function LivePage() {
  const [live, matchesData, teamsData] = await Promise.all([
    getLiveGame(),
    getMatches(),
    getTeams(),
  ]);

  if (!live) {
    return <NoLiveGame />;
  }

  const match = matchesData.matches.find((m) => m.id === live.matchId)!;
  const teamById = Object.fromEntries(teamsData.teams.map((t) => [t.id, t]));
  const blueTeam = teamById[live.teams.blue.id]!;
  const redTeam = teamById[live.teams.red.id]!;
  const winProb = live.turningPoints[live.turningPoints.length - 1]?.winProbability ?? 0.5;

  const blueParticipants = live.participants
    .filter((p) => p.team === blueTeam.id)
    .sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role));
  const redParticipants = live.participants
    .filter((p) => p.team === redTeam.id)
    .sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role));

  return (
    <>
      <SiteHeader active="Live" />

      <PageHero
        eyebrow={`● Live · Game ${live.gameNumber} · ${fmt.time(live.gameTime)}`}
        title="Live turning points"
        description="Riot livestats feed 기반 실시간 골드 흐름과 터닝 포인트 추정. VOD/GRID 레벨 분석만큼 정밀하진 않지만, 지금 이 순간 승부가 어디로 기울고 있는지 빠르게 읽어냅니다."
      />

      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          {/* Team header */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6 mb-10 px-8 py-6 bg-bg-primary border border-gold-soft">
            <TeamBlock
              color={blueTeam.color}
              code={blueTeam.logo}
              name={blueTeam.nameKo}
              side="blue"
              kills={live.teams.blue.kills}
              gold={live.teams.blue.gold}
            />

            <div className="text-center">
              <div className="eyebrow mb-2">Series · BO{match.bestOf}</div>
              <div className="font-display text-5xl font-semibold mb-2">
                <span
                  className={
                    match.teamA.score > match.teamB.score ? 'text-gold-bright' : 'text-gold-muted'
                  }
                >
                  {match.teamA.score}
                </span>
                <span className="text-gold-dark mx-2">—</span>
                <span
                  className={
                    match.teamB.score > match.teamA.score ? 'text-gold-bright' : 'text-gold-muted'
                  }
                >
                  {match.teamB.score}
                </span>
              </div>
              <div className="font-mono text-[0.7rem] text-gold-dark tracking-widest">
                GAME {live.gameNumber} IN PROGRESS
              </div>
            </div>

            <TeamBlock
              color={redTeam.color}
              code={redTeam.logo}
              name={redTeam.nameKo}
              side="red"
              kills={live.teams.red.kills}
              gold={live.teams.red.gold}
              reverse
            />
          </div>

          {/* KPI row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            <Kpi
              label="Gold lead"
              value={fmt.gold(live.teams.blue.gold - live.teams.red.gold)}
              color={blueTeam.color}
            />
            <Kpi
              label="Towers"
              value={`${live.teams.blue.towers} — ${live.teams.red.towers}`}
            />
            <Kpi label="Dragons" value={`${live.teams.blue.dragons} — ${live.teams.red.dragons}`} />
            <Kpi
              label="Win probability"
              value={`${(winProb * 100).toFixed(0)}%`}
              color={winProb >= 0.5 ? blueTeam.color : redTeam.color}
              sub={winProb >= 0.5 ? blueTeam.nameKo : redTeam.nameKo}
            />
          </div>

          {/* Gold chart */}
          <div className="mb-4">
            <div className="eyebrow mb-2">Gold timeline</div>
            <h2>골드 격차 추이</h2>
          </div>
          <div className="hex-frame-plain mb-12 p-6">
            <GoldChart
              timeline={live.goldTimeline}
              turningPoints={live.turningPoints}
              blueColor={blueTeam.color}
              redColor={redTeam.color}
            />
          </div>

          {/* Turning points */}
          <div className="mb-4">
            <div className="eyebrow mb-2">Detected events</div>
            <h2>터닝 포인트</h2>
          </div>
          <div className="space-y-3 mb-12">
            {live.turningPoints.map((tp, i) => (
              <TurningPointRow key={i} tp={tp} index={i} teamById={teamById} />
            ))}
          </div>

          {/* Participants */}
          {live.participants.length > 0 && (
            <>
              <div className="mb-4">
                <div className="eyebrow mb-2">Per-participant</div>
                <h2>참가자 스탯</h2>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ParticipantTable
                  title={blueTeam.nameKo}
                  color={blueTeam.color}
                  participants={blueParticipants}
                />
                <ParticipantTable
                  title={redTeam.nameKo}
                  color={redTeam.color}
                  participants={redParticipants}
                />
              </div>
            </>
          )}
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

function TeamBlock({
  color,
  code,
  name,
  side,
  kills,
  gold,
  reverse,
}: {
  color: string;
  code: string;
  name: string;
  side: 'blue' | 'red';
  kills: number;
  gold: number;
  reverse?: boolean;
}) {
  return (
    <div className={`flex items-center gap-4 ${reverse ? 'flex-row-reverse text-right' : ''}`}>
      <TeamCrest color={color} code={code} size="xl" />
      <div>
        <div className="eyebrow mb-1">
          {side} side
        </div>
        <div className="font-display text-xl text-gold-bright mb-1">{name}</div>
        <div className="font-mono text-sm text-gold">
          {kills} kills · {fmt.gold(gold)} gold
        </div>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  color,
  sub,
}: {
  label: string;
  value: string;
  color?: string;
  sub?: string;
}) {
  return (
    <div className="px-5 py-4 bg-bg-primary border border-dim">
      <div className="eyebrow mb-2">{label}</div>
      <div className="font-display text-2xl" style={{ color: color ?? '#f0e6d2' }}>
        {value}
      </div>
      {sub && <div className="text-xs text-gold-muted mt-1">{sub}</div>}
    </div>
  );
}

function TurningPointRow({
  tp,
  index,
  teamById,
}: {
  tp: TurningPoint;
  index: number;
  teamById: Record<string, { color: string; nameKo: string; logo: string }>;
}) {
  const team = teamById[tp.team];
  const accentColor = team?.color ?? '#c8aa6e';

  return (
    <div className="flex gap-5 px-5 py-4 bg-bg-primary border-l-2 border border-dim"
         style={{ borderLeftColor: accentColor }}>
      <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center font-display text-sm bg-gold text-bg-deep font-semibold">
        {index + 1}
      </div>
      <div className="flex-1">
        <div className="flex items-baseline gap-4 mb-1">
          <span className="font-mono text-sm text-gold-bright">{fmt.time(tp.time)}</span>
          <span className="font-display text-gold-bright">{tp.title}</span>
          <span className="font-mono text-[0.7rem] px-1.5 py-0.5 border border-gold-dark text-gold-dark uppercase">
            {tp.type}
          </span>
        </div>
        <p className="text-sm text-gold-muted">{tp.summary}</p>
      </div>
      <div className="flex flex-col items-end justify-center gap-1 w-28 text-right">
        <div className="font-mono text-[0.7rem] text-gold-dark">GOLD Δ</div>
        <div className={`font-mono text-sm ${tp.goldDelta >= 0 ? 'text-hex-teal' : 'text-accent-danger'}`}>
          {tp.goldDelta >= 0 ? '+' : ''}
          {fmt.gold(tp.goldDelta)}
        </div>
        <div className="font-mono text-[0.7rem] text-gold-dark mt-1">WIN PROB</div>
        <div className="font-mono text-sm text-gold-bright">
          {(tp.winProbability * 100).toFixed(0)}%
        </div>
      </div>
    </div>
  );
}

function ParticipantTable({
  title,
  color,
  participants,
}: {
  title: string;
  color: string;
  participants: { role: Role; player: string; champion: string; kda: string; cs: number; gold: number }[];
}) {
  return (
    <div className="hex-frame-plain p-0 overflow-hidden">
      <div className="px-5 py-3 border-b border-dim flex items-center gap-3">
        <div className="w-3 h-3" style={{ background: color }} />
        <span className="font-display text-gold-bright">{title}</span>
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b border-dim">
            <th className="eyebrow px-3 py-2 text-left font-normal">Role</th>
            <th className="eyebrow px-3 py-2 text-left font-normal">Player</th>
            <th className="eyebrow px-3 py-2 text-left font-normal">Champion</th>
            <th className="eyebrow px-3 py-2 text-right font-normal">KDA</th>
            <th className="eyebrow px-3 py-2 text-right font-normal">CS</th>
            <th className="eyebrow px-3 py-2 text-right font-normal">Gold</th>
          </tr>
        </thead>
        <tbody>
          {participants.map((p) => (
            <tr key={p.role} className="border-b border-dim last:border-b-0 hover:bg-bg-tertiary">
              <td className="px-3 py-2 font-mono text-[0.7rem] text-gold-dark">{p.role}</td>
              <td className="px-3 py-2 text-gold-bright text-sm">{p.player}</td>
              <td className="px-3 py-2 text-gold text-sm">{p.champion}</td>
              <td className="px-3 py-2 text-right font-mono text-sm text-gold">{p.kda}</td>
              <td className="px-3 py-2 text-right font-mono text-sm text-gold">{p.cs}</td>
              <td className="px-3 py-2 text-right font-mono text-sm text-gold-bright">
                {fmt.gold(p.gold)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NoLiveGame() {
  return (
    <>
      <SiteHeader active="Live" />
      <PageHero
        eyebrow="Live analytics"
        title="현재 진행 중인 경기가 없습니다"
        description="다음 경기가 시작되면 골드 흐름, 터닝 포인트, 참가자 스탯이 실시간으로 여기에 표시돼요."
      />
      <SiteFooter />
    </>
  );
}
