'use client';

import { useState } from 'react';
import type { SummonerSnapshot, RiotRegion } from '@/lib/api/riotgames';

const REGIONS: Array<{ value: RiotRegion; label: string }> = [
  { value: 'kr',   label: 'KR' },
  { value: 'na1',  label: 'NA' },
  { value: 'euw1', label: 'EUW' },
  { value: 'jp1',  label: 'JP' },
];

export function SummonerSearch() {
  const [riotId, setRiotId] = useState('Hide on bush#KR1');
  const [region, setRegion] = useState<RiotRegion>('kr');
  const [state, setState] = useState<
    | { kind: 'idle' }
    | { kind: 'loading' }
    | { kind: 'error'; message: string }
    | { kind: 'ok'; data: SummonerSnapshot }
  >({ kind: 'idle' });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!riotId.trim()) return;
    setState({ kind: 'loading' });
    try {
      const res = await fetch(
        `/api/summoner?id=${encodeURIComponent(riotId)}&region=${region}&matches=5`
      );
      const body = await res.json();
      if (!res.ok) {
        setState({ kind: 'error', message: body.error ?? `HTTP ${res.status}` });
        return;
      }
      setState({ kind: 'ok', data: body });
    } catch (err) {
      setState({
        kind: 'error',
        message: err instanceof Error ? err.message : 'network error',
      });
    }
  }

  return (
    <div>
      <form onSubmit={submit} className="flex flex-wrap gap-3 mb-8">
        <div className="flex-1 min-w-[240px]">
          <label htmlFor="riotId" className="eyebrow block mb-2">
            Riot ID
          </label>
          <input
            id="riotId"
            type="text"
            value={riotId}
            onChange={(e) => setRiotId(e.target.value)}
            placeholder="Hide on bush#KR1"
            className="w-full h-11 px-4 bg-bg-primary border border-dim focus:border-gold-soft text-gold-bright font-mono text-sm focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="region" className="eyebrow block mb-2">
            Region
          </label>
          <select
            id="region"
            value={region}
            onChange={(e) => setRegion(e.target.value as RiotRegion)}
            className="h-11 px-3 bg-bg-primary border border-dim text-gold-bright font-mono text-sm focus:outline-none focus:border-gold-soft"
          >
            {REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div className="self-end">
          <button
            type="submit"
            disabled={state.kind === 'loading'}
            className="btn-primary disabled:opacity-50 h-11"
          >
            {state.kind === 'loading' ? 'Searching…' : 'Search'}
          </button>
        </div>
      </form>

      {state.kind === 'error' && <ErrorPanel message={state.message} />}
      {state.kind === 'ok' && <SnapshotView data={state.data} />}
      {state.kind === 'idle' && <IdleHint />}
    </div>
  );
}

function IdleHint() {
  return (
    <div className="text-sm text-gold-muted">
      <p className="mb-2">
        Riot ID 형식은 <code className="font-mono text-gold">Name#TAG</code>에요. 예시:
      </p>
      <ul className="font-mono text-xs space-y-1 ml-4">
        <li>Hide on bush#KR1 <span className="text-gold-dark">— Faker</span></li>
        <li>GEN Chovy#KR1</li>
        <li>T1 Zeus#KR1</li>
      </ul>
    </div>
  );
}

function ErrorPanel({ message }: { message: string }) {
  const needsKey = message.includes('RIOT_API_KEY');
  return (
    <div className="hex-frame-plain border-accent-danger/40 p-6">
      <div className="eyebrow text-accent-danger mb-2">Error</div>
      <p className="text-gold-bright mb-3">{message}</p>
      {needsKey && (
        <div className="text-sm text-gold-muted space-y-2">
          <p>Riot Games API 키를 먼저 설정해야 해요.</p>
          <ol className="list-decimal list-inside space-y-1">
            <li><a href="https://developer.riotgames.com" target="_blank" rel="noopener noreferrer" className="text-gold hover:text-gold-bright">developer.riotgames.com</a> 에서 키 발급</li>
            <li>프로젝트 루트의 <code className="font-mono text-gold">.env.local</code> 에 추가:
              <pre className="font-mono text-xs bg-bg-deep border border-dim px-3 py-2 mt-2">RIOT_API_KEY=RGAPI-your-key-here</pre>
            </li>
            <li>서버 재시작</li>
          </ol>
          <p className="text-gold-dark text-xs mt-3">
            💡 개발용 키는 24시간마다 만료돼요. Production용은 별도 신청 필요.
          </p>
        </div>
      )}
    </div>
  );
}

function SnapshotView({ data }: { data: SummonerSnapshot }) {
  const soloQ = data.leagueEntries.find((e) => e.queueType === 'RANKED_SOLO_5x5');
  const flex = data.leagueEntries.find((e) => e.queueType === 'RANKED_FLEX_SR');

  return (
    <div className="space-y-8">
      {/* Account header */}
      <div className="hex-frame p-6">
        <div className="flex flex-wrap items-center gap-6">
          <div
            className="w-20 h-20 flex items-center justify-center font-display text-2xl font-semibold rotate-45 flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #c8aa6e44, #c8aa6e11)',
              border: '1px solid #c8aa6e88',
              color: '#f0e6d2',
            }}
          >
            <span className="-rotate-45">
              {data.account.gameName[0]?.toUpperCase() ?? '?'}
            </span>
          </div>
          <div className="flex-1 min-w-[200px]">
            <div className="eyebrow mb-1">Riot ID</div>
            <h2 className="mb-1">
              {data.account.gameName}
              <span className="text-gold-dark font-mono text-sm ml-2">
                #{data.account.tagLine}
              </span>
            </h2>
            <div className="text-gold-muted text-sm">
              Level <span className="font-mono text-gold-bright">{data.summoner.summonerLevel}</span>
            </div>
          </div>
          <div className="flex gap-3">
            {soloQ && <RankBadge label="Solo" entry={soloQ} />}
            {flex && <RankBadge label="Flex" entry={flex} />}
          </div>
        </div>
      </div>

      {/* Recent matches */}
      <div>
        <div className="eyebrow mb-2">Last {data.recentMatches.length} ranked games</div>
        <h3 className="mb-5">최근 경기</h3>

        {data.recentMatches.length === 0 ? (
          <p className="text-gold-muted text-sm">경기 기록이 없습니다.</p>
        ) : (
          <div className="space-y-2">
            {data.recentMatches.map((m) => (
              <MatchRow key={m.metadata.matchId} match={m} puuid={data.account.puuid} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function RankBadge({
  label,
  entry,
}: {
  label: string;
  entry: { tier: string; rank: string; leaguePoints: number; wins: number; losses: number };
}) {
  const total = entry.wins + entry.losses;
  const winRate = total > 0 ? (entry.wins / total) * 100 : 0;
  return (
    <div className="bg-bg-primary border border-dim px-4 py-3 min-w-[140px]">
      <div className="eyebrow mb-1">{label}</div>
      <div className="font-display text-gold-bright">
        {entry.tier} {entry.rank}
      </div>
      <div className="font-mono text-xs text-gold mt-1">
        {entry.leaguePoints} LP · {winRate.toFixed(0)}%
      </div>
    </div>
  );
}

function MatchRow({
  match,
  puuid,
}: {
  match: { info: { gameDuration: number; gameCreation: number; queueId: number; participants: Array<{ puuid: string; championName: string; win: boolean; kills: number; deaths: number; assists: number; totalMinionsKilled: number; neutralMinionsKilled: number; goldEarned: number; totalDamageDealtToChampions: number; visionScore: number; teamPosition: string }> } };
  puuid: string;
}) {
  const me = match.info.participants.find((p) => p.puuid === puuid);
  if (!me) return null;

  const cs = me.totalMinionsKilled + me.neutralMinionsKilled;
  const minutes = Math.floor(match.info.gameDuration / 60);
  const seconds = match.info.gameDuration % 60;
  const kda = me.deaths === 0
    ? (me.kills + me.assists).toFixed(2)
    : ((me.kills + me.assists) / me.deaths).toFixed(2);

  const ago = timeAgo(match.info.gameCreation);
  const queueLabel = queueLabelById(match.info.queueId);

  return (
    <div
      className="grid grid-cols-[60px_1fr_auto_auto] items-center gap-4 px-4 py-3 bg-bg-primary border border-dim"
      style={{ borderLeftColor: me.win ? '#16d4a7' : '#ef4444', borderLeftWidth: '2px' }}
    >
      <div>
        <div className={`font-display text-sm ${me.win ? 'text-hex-teal' : 'text-accent-danger'}`}>
          {me.win ? 'Win' : 'Loss'}
        </div>
        <div className="font-mono text-[0.65rem] text-gold-dark">
          {minutes}:{String(seconds).padStart(2, '0')}
        </div>
      </div>

      <div>
        <div className="text-gold-bright">{me.championName}</div>
        <div className="font-mono text-[0.7rem] text-gold-dark">
          {queueLabel} · {ago}
        </div>
      </div>

      <div className="text-right">
        <div className="font-mono text-gold-bright">
          {me.kills} / <span className="text-accent-danger">{me.deaths}</span> / {me.assists}
        </div>
        <div className="font-mono text-[0.7rem] text-gold-dark">
          KDA {kda}
        </div>
      </div>

      <div className="text-right hidden md:block">
        <div className="font-mono text-xs text-gold">
          {cs} CS · {(me.goldEarned / 1000).toFixed(1)}k gold
        </div>
        <div className="font-mono text-[0.7rem] text-gold-dark">
          {me.totalDamageDealtToChampions.toLocaleString()} dmg
        </div>
      </div>
    </div>
  );
}

function timeAgo(ms: number): string {
  const diff = Date.now() - ms;
  const hours = Math.floor(diff / 1000 / 60 / 60);
  if (hours < 1) return '방금 전';
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}일 전`;
  return `${Math.floor(days / 30)}개월 전`;
}

function queueLabelById(id: number): string {
  switch (id) {
    case 420: return '솔로랭크';
    case 440: return '자유랭크';
    case 450: return 'ARAM';
    case 400: case 430: return '일반';
    case 700: return '격전';
    default:  return `Queue ${id}`;
  }
}
