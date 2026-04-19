// ============================================================
// Team alias resolver
// ============================================================
// The Riot API uses short codes ("HLE", "T1") but users write
// "한화", "SKT T1", "디플러스 기아", etc. This module normalizes
// every form to a canonical team id.
// ============================================================

import type { Team, TeamId } from '../types';

const ALIAS_MAP: Record<string, TeamId> = {
  // Gen.G
  'gen.g': 'geng', 'geng': 'geng', 'gen': 'geng', '젠지': 'geng', 'gen g': 'geng',

  // Hanwha Life Esports
  'hle': 'hle', '한화': 'hle', '한화생명': 'hle', '한화생명e-sports': 'hle',
  'hanwha': 'hle', 'hanwha life': 'hle',

  // T1
  't1': 't1', 'skt t1': 't1', 'skt': 't1', 'sk telecom t1': 't1',

  // Dplus KIA (ex-DWG, ex-DAMWON)
  'dk': 'dk', 'dplus': 'dk', 'dplus kia': 'dk', '디플러스': 'dk',
  '디플러스 기아': 'dk', 'dwg kia': 'dk', 'damwon': 'dk', 'dwg': 'dk',

  // KT Rolster
  'kt': 'kt', 'kt rolster': 'kt', 'kt롤스터': 'kt', 'kt 롤스터': 'kt',

  // Kwangdong Freecs
  'kdf': 'kdf', '광동': 'kdf', '광동 프릭스': 'kdf', '광동프릭스': 'kdf',
  'kwangdong': 'kdf', 'kwangdong freecs': 'kdf',

  // DN FREECS (ex-Afreeca/KSV)
  'dnf': 'dnf', 'dn freecs': 'dnf', 'dn 프릭스': 'dnf',

  // BNK FearX (ex-BRO, ex-Brion)
  'bfx': 'bro', 'bnk': 'bro', 'fearx': 'bro', 'bnk fearx': 'bro',
  'bro': 'bro', 'brion': 'bro', 'fredit brion': 'bro',

  // DRX
  'drx': 'drx',

  // Nongshim RedForce
  'ns': 'ns', 'nongshim': 'ns', 'nongshim redforce': 'ns', 'nsrf': 'ns',
  'ns redforce': 'ns', '농심': 'ns', '농심 레드포스': 'ns', '농심레드포스': 'ns',
};

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Resolve any team name variant to a canonical team id.
 * Returns `null` if no match.
 */
export function resolveTeamId(input: string): TeamId | null {
  if (!input) return null;
  const key = normalize(input);
  if (ALIAS_MAP[key]) return ALIAS_MAP[key];

  // Try without spaces
  const compact = key.replace(/\s+/g, '');
  for (const [alias, id] of Object.entries(ALIAS_MAP)) {
    if (alias.replace(/\s+/g, '') === compact) return id;
  }

  // Partial match fallback
  for (const [alias, id] of Object.entries(ALIAS_MAP)) {
    if (key.includes(alias) || alias.includes(key)) return id;
  }

  return null;
}

export function findTeamByAlias(teams: Team[], input: string): Team | undefined {
  const id = resolveTeamId(input);
  if (!id) return undefined;
  return teams.find((t) => t.id === id);
}
