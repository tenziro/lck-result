'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils/cn';

interface PlayerAvatarProps {
  name: string;
  teamColor: string;
  /** Optional Riot-hosted image URL. If provided, tried first. */
  imageUrl?: string;
  /** Optional champion id for Data Dragon fallback icon. */
  champion?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-16 h-16 text-lg',
  xl: 'w-28 h-28 text-4xl',
} as const;

/**
 * Player avatar with legal image sources.
 *
 * Priority chain:
 *   1. `imageUrl` — when the LoL Esports CDN has a player portrait
 *   2. Data Dragon champion icon — Riot's public CDN
 *   3. Initial on team-colored hex background
 *
 * We deliberately do NOT scrape images from fan wikis (namu.wiki,
 * fandom, etc) for legal / stability reasons. All images in this
 * fallback chain are hosted by Riot Games on their public CDNs.
 */
export function PlayerAvatar({
  name,
  teamColor,
  imageUrl,
  champion,
  size = 'md',
  className,
}: PlayerAvatarProps) {
  const [imageErrored, setImageErrored] = useState(false);
  const [championErrored, setChampionErrored] = useState(false);

  // Resolve the Data Dragon URL for a champion. Data Dragon uses champion
  // ids with no spaces/punctuation: "KSante" not "K'Sante".
  const championIcon = champion
    ? `https://ddragon.leagueoflegends.com/cdn/14.24.1/img/champion/${normalizeChampionId(champion)}.png`
    : null;

  if (imageUrl && !imageErrored) {
    return (
      <div
        className={cn(
          'flex items-center justify-center overflow-hidden rotate-45 flex-shrink-0',
          SIZE_MAP[size],
          className
        )}
        style={{ border: `1px solid ${teamColor}88` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover -rotate-45 scale-[1.42]"
          onError={() => setImageErrored(true)}
        />
      </div>
    );
  }

  if (championIcon && !championErrored) {
    return (
      <div
        className={cn(
          'flex items-center justify-center overflow-hidden rotate-45 flex-shrink-0',
          SIZE_MAP[size],
          className
        )}
        style={{ border: `1px solid ${teamColor}88`, background: `${teamColor}22` }}
        title={`${name} · ${champion}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={championIcon}
          alt={`${name} signature champion`}
          className="w-full h-full object-cover -rotate-45 scale-[1.42]"
          onError={() => setChampionErrored(true)}
        />
      </div>
    );
  }

  // Final fallback: team-colored initial
  return (
    <div
      className={cn(
        'flex items-center justify-center font-display font-semibold rotate-45 flex-shrink-0',
        SIZE_MAP[size],
        className
      )}
      style={{
        background: `linear-gradient(135deg, ${teamColor}44, ${teamColor}11)`,
        border: `1px solid ${teamColor}88`,
        color: '#f0e6d2',
      }}
    >
      <span className="-rotate-45">{name[0]?.toUpperCase() ?? '?'}</span>
    </div>
  );
}

/**
 * Normalize a champion display name to Data Dragon's id format.
 * DDragon uses PascalCase with no punctuation:
 *   "K'Sante"   → "KSante"
 *   "Lee Sin"   → "LeeSin"
 *   "Kai'Sa"    → "Kaisa"
 *   "Dr. Mundo" → "DrMundo"
 */
function normalizeChampionId(name: string): string {
  // Hard overrides for tricky cases DDragon disagrees with
  const overrides: Record<string, string> = {
    "K'Sante": 'KSante',
    "Kai'Sa": 'Kaisa',
    "Vel'Koz": 'Velkoz',
    "Cho'Gath": 'Chogath',
    "Kha'Zix": 'Khazix',
    "Rek'Sai": 'RekSai',
    "Kog'Maw": 'KogMaw',
    "Nunu & Willump": 'Nunu',
    "Dr. Mundo": 'DrMundo',
    'Wukong': 'MonkeyKing',
    'Renata Glasc': 'Renata',
  };
  if (overrides[name]) return overrides[name];
  return name.replace(/[^A-Za-z0-9]/g, '');
}
