'use client';

import { useState } from 'react';
import type { MetaData, Role, ChampionStats } from '@/lib/types';
import { fmt } from '@/lib/utils/cn';

const ROLES: Role[] = ['TOP', 'JUNGLE', 'MID', 'BOT', 'SUPPORT'];

interface Props {
  meta: MetaData;
}

export function MetaPageClient({ meta }: Props) {
  const [role, setRole] = useState<Role>('TOP');
  const champs = meta.tierLists[role];

  return (
    <>
      {/* Role tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {ROLES.map((r) => (
          <button
            key={r}
            onClick={() => setRole(r)}
            className={`chip ${role === r ? 'active' : ''}`}
            type="button"
          >
            {r}
          </button>
        ))}
      </div>

      {/* Tier list */}
      <div className="hex-frame p-0 overflow-hidden mb-12">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gold-soft">
              <Th>Tier</Th>
              <Th>Champion</Th>
              <Th>Win rate</Th>
              <Th>Pick</Th>
              <Th>Ban</Th>
              <Th>Δ vs {meta.previousPatch}</Th>
            </tr>
          </thead>
          <tbody>
            {champs.map((c) => (
              <ChampRow key={c.champion} champ={c} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Synergies */}
      <div className="mb-6">
        <div className="eyebrow mb-2">Champion synergies</div>
        <h2>조합 시너지</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {meta.synergies.map((s, i) => (
          <div
            key={i}
            className="bg-bg-primary border border-dim p-5 hover:border-gold-soft transition-colors"
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="font-display text-base text-gold-bright">{s.championA}</span>
              <span className="text-gold-dark">+</span>
              <span className="font-display text-base text-gold-bright">{s.championB}</span>
            </div>
            <div className="flex justify-between items-baseline mb-2">
              <span className="eyebrow">Win rate</span>
              <span className="font-mono text-lg text-hex-teal">{fmt.pct(s.winRate)}</span>
            </div>
            <div className="h-1 bg-bg-surface mb-3 overflow-hidden">
              <div className="h-full bg-hex-teal" style={{ width: `${s.winRate * 100}%` }} />
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gold-muted">{s.note}</span>
              <span className="font-mono text-gold-dark">{s.games} games</span>
            </div>
          </div>
        ))}
      </div>

      {/* Delta chart — top movers */}
      <div className="mb-6">
        <div className="eyebrow mb-2">Patch {meta.previousPatch} → {meta.patch}</div>
        <h2>승률 변화 · 상위 티어</h2>
      </div>

      <div className="hex-frame-plain">
        <div className="space-y-3">
          {champs.map((c) => {
            const pct = Math.abs(c.delta) * 100 * 8; // scale
            const positive = c.delta >= 0;
            return (
              <div key={c.champion} className="grid grid-cols-[120px_1fr_60px] items-center gap-4">
                <span className="text-sm text-gold-bright">{c.champion}</span>
                <div className="relative h-2 bg-bg-surface">
                  <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gold-dark" />
                  <div
                    className="absolute top-0 h-full"
                    style={{
                      left: positive ? '50%' : `${50 - Math.min(pct, 50)}%`,
                      width: `${Math.min(pct, 50)}%`,
                      background: positive ? '#16d4a7' : '#ef4444',
                    }}
                  />
                </div>
                <span
                  className={`font-mono text-sm text-right ${
                    positive ? 'text-hex-teal' : 'text-accent-danger'
                  }`}
                >
                  {positive ? '+' : ''}
                  {(c.delta * 100).toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="font-mono text-[0.7rem] tracking-[0.15em] uppercase text-gold-dark text-left px-4 py-3 font-normal">
      {children}
    </th>
  );
}

function ChampRow({ champ }: { champ: ChampionStats }) {
  const wrColor =
    champ.winRate >= 0.55 ? 'text-hex-teal'
    : champ.winRate >= 0.50 ? 'text-gold'
    : 'text-accent-danger';

  return (
    <tr className="border-b border-dim last:border-b-0 hover:bg-bg-tertiary transition-colors">
      <td className="px-4 py-3">
        <span className="font-display text-sm px-2 py-0.5 border border-gold text-gold">
          {champ.tier}
        </span>
      </td>
      <td className="px-4 py-3 font-display text-gold-bright">{champ.champion}</td>
      <td className={`px-4 py-3 font-mono ${wrColor}`}>{fmt.pct(champ.winRate)}</td>
      <td className="px-4 py-3 font-mono text-gold">{fmt.pct(champ.pickRate)}</td>
      <td className="px-4 py-3 font-mono text-gold">{fmt.pct(champ.banRate)}</td>
      <td
        className={`px-4 py-3 font-mono ${
          champ.delta >= 0 ? 'text-hex-teal' : 'text-accent-danger'
        }`}
      >
        {champ.delta >= 0 ? '+' : ''}
        {(champ.delta * 100).toFixed(1)}%
      </td>
    </tr>
  );
}
