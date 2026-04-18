import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { PlayerAvatar } from '@/components/ui/PlayerAvatar';
import { getTeam, getTeams, getMatches } from '@/lib/data';
import { fmt } from '@/lib/utils/cn';
import type { Match, Team } from '@/lib/types';

// Static generation for all teams
export async function generateStaticParams() {
  const { teams } = await getTeams();
  return teams.map((t) => ({ id: t.id }));
}

export default async function TeamDetailPage({ params }: { params: { id: string } }) {
  const [team, matchesData, teamsData] = await Promise.all([
    getTeam(params.id),
    getMatches(),
    getTeams(),
  ]);
  if (!team) notFound();

  const teamById = Object.fromEntries(teamsData.teams.map((t) => [t.id, t]));

  const teamMatches = matchesData.matches.filter(
    (m) => m.teamA.id === team.id || m.teamB.id === team.id
  );
  const recent = teamMatches.filter((m) => m.status === 'completed').slice(0, 5);
  const upcoming = teamMatches.filter((m) => m.status === 'upcoming').slice(0, 3);

  const winRate = team.record.wins / (team.record.wins + team.record.losses);
  const totalGames = teamMatches.filter((m) => m.status !== 'upcoming').length;

  return (
    <>
      <SiteHeader active="Teams" />

      {/* Team hero */}
      <section
        className="py-16 border-b border-gold-soft relative overflow-hidden"
        style={{
          backgroundImage: `radial-gradient(ellipse at 20% 50%, ${team.color}22 0%, transparent 50%), radial-gradient(ellipse at 50% 0%, rgba(200, 170, 110, 0.08) 0%, transparent 60%)`,
        }}
      >
        <div className="max-w-[1280px] mx-auto px-8">
          <Link href="/teams" className="eyebrow mb-8 inline-block hover:text-gold">
            ← Teams
          </Link>
          <div className="flex items-center gap-8">
            <TeamCrest color={team.color} code={team.logo} size="xl" className="!w-28 !h-28 !text-3xl" />
            <div className="flex-1">
              <div className="eyebrow mb-3">
                Rank #{team.rank} · {team.name}
              </div>
              <h1 className="text-5xl mb-3">{team.nameKo}</h1>
              <div className="flex items-center gap-6 text-gold-muted text-sm">
                <span>
                  <span className="font-mono text-gold-bright text-base mr-1">
                    {team.record.wins}-{team.record.losses}
                  </span>
                  ({(winRate * 100).toFixed(1)}%)
                </span>
                <span className="text-gold-dark">·</span>
                <span>
                  Power rating{' '}
                  <span className="font-mono text-gold-bright">{team.powerRating}</span>
                </span>
                <span className="text-gold-dark">·</span>
                <span>
                  Streak{' '}
                  <span
                    className={`font-mono ${
                      team.streak.startsWith('W') ? 'text-hex-teal' : 'text-accent-danger'
                    }`}
                  >
                    {team.streak}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-8">
            <div className="eyebrow mr-2 self-center">Aliases</div>
            {team.aliases.map((alias) => (
              <span
                key={alias}
                className="font-mono text-xs px-2.5 py-1 border border-dim text-gold-muted"
              >
                {alias}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Roster */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          <div className="eyebrow mb-2">Active roster</div>
          <h2 className="mb-6">선수단</h2>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {team.roster.map((p) => (
              <div
                key={p.role}
                className="bg-bg-primary border border-dim p-5 text-center hover:border-gold-soft transition-colors"
              >
                <div className="flex justify-center mb-4">
                  <PlayerAvatar
                    name={p.name}
                    teamColor={team.color}
                    champion={p.champion}
                    size="lg"
                  />
                </div>
                <div className="eyebrow text-[0.65rem] mb-1.5">{p.role}</div>
                <div className="font-display text-lg text-gold-bright mb-1">{p.name}</div>
                <div className="font-mono text-[0.7rem] text-gold">{p.champion}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats block */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          <div className="eyebrow mb-2">Performance</div>
          <h2 className="mb-6">스플릿 성적</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Games played" value={`${totalGames}`} />
            <StatCard
              label="Win rate"
              value={fmt.pct(winRate)}
              tint={winRate >= 0.5 ? 'teal' : 'red'}
            />
            <StatCard label="Power rating" value={`${team.powerRating}`} />
            <StatCard label="Current rank" value={`#${team.rank}`} />
          </div>
        </div>
      </section>

      {/* Recent matches */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <div className="eyebrow mb-2">Last 5 matches</div>
            <h2 className="mb-6">최근 경기</h2>
            <div className="space-y-2">
              {recent.length === 0 && (
                <div className="text-gold-muted text-sm">최근 경기 기록이 없습니다.</div>
              )}
              {recent.map((m) => (
                <TeamMatchRow key={m.id} match={m} teamId={team.id} teamById={teamById} />
              ))}
            </div>
          </div>

          <div>
            <div className="eyebrow mb-2">Coming up</div>
            <h2 className="mb-6">다음 경기</h2>
            <div className="space-y-2">
              {upcoming.length === 0 && (
                <div className="text-gold-muted text-sm">예정된 경기가 없습니다.</div>
              )}
              {upcoming.map((m) => (
                <TeamMatchRow key={m.id} match={m} teamId={team.id} teamById={teamById} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

function StatCard({
  label,
  value,
  tint,
}: {
  label: string;
  value: string;
  tint?: 'teal' | 'red';
}) {
  const color = tint === 'teal' ? 'text-hex-teal' : tint === 'red' ? 'text-accent-danger' : 'text-gold-bright';
  return (
    <div className="px-5 py-4 bg-bg-primary border border-dim">
      <div className="eyebrow mb-2">{label}</div>
      <div className={`font-display text-3xl ${color}`}>{value}</div>
    </div>
  );
}

function TeamMatchRow({
  match,
  teamId,
  teamById,
}: {
  match: Match;
  teamId: string;
  teamById: Record<string, Team>;
}) {
  const isTeamA = match.teamA.id === teamId;
  const opponent = isTeamA ? teamById[match.teamB.id] : teamById[match.teamA.id];
  if (!opponent) return null;

  const ownScore = isTeamA ? match.teamA.score : match.teamB.score;
  const oppScore = isTeamA ? match.teamB.score : match.teamA.score;
  const isCompleted = match.status === 'completed';
  const won = isCompleted && ownScore > oppScore;

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 bg-bg-primary border border-dim hover:border-gold-soft transition-colors">
      <div className="font-mono text-[0.72rem] text-gold-dark tracking-wider w-20">
        {match.date.slice(5)}
      </div>

      <div className="flex items-center gap-2 flex-1">
        <span className="text-gold-dark text-xs">vs</span>
        <TeamCrest color={opponent.color} code={opponent.logo} size="sm" />
        <span className="text-sm text-gold-bright">{opponent.nameKo}</span>
      </div>

      {isCompleted ? (
        <>
          <div className="font-display text-lg font-medium">
            <span className={won ? 'text-gold-bright' : 'text-gold-muted'}>{ownScore}</span>
            <span className="text-gold-dark mx-1.5">—</span>
            <span className={!won ? 'text-gold-bright' : 'text-gold-muted'}>{oppScore}</span>
          </div>
          <span
            className={`font-mono text-[0.7rem] px-1.5 py-0.5 border border-current w-10 text-center ${
              won ? 'text-hex-teal' : 'text-accent-danger'
            }`}
          >
            {won ? 'W' : 'L'}
          </span>
        </>
      ) : (
        <span className="font-mono text-xs text-gold-dark">{match.time}</span>
      )}
    </div>
  );
}
