import type { MetaData } from '../types';

export const MOCK_META: MetaData = {
  patch: '26.07',
  previousPatch: '26.06',
  sampleSize: 1248,
  updated: '2026-04-01',
  summary: '탑 브루저 메타. 정글은 갱킹형 챔피언 픽률 상승. 바텀은 AD 캐리 + 디스인게이지 서포터 조합이 지배적.',
  tierLists: {
    TOP: [
      { champion: "K'Sante", winRate: 0.624, pickRate: 0.782, banRate: 0.215, delta: 0.04, tier: 'S+' },
      { champion: 'Gnar',    winRate: 0.583, pickRate: 0.621, banRate: 0.082, delta: 0.02, tier: 'S' },
      { champion: 'Renekton',winRate: 0.548, pickRate: 0.412, banRate: 0.121, delta: -0.01, tier: 'A' },
      { champion: 'Aatrox',  winRate: 0.521, pickRate: 0.387, banRate: 0.068, delta: 0.01,  tier: 'A' },
      { champion: 'Camille', winRate: 0.482, pickRate: 0.241, banRate: 0.032, delta: -0.03, tier: 'B' },
    ],
    JUNGLE: [
      { champion: 'Vi',      winRate: 0.581, pickRate: 0.642, banRate: 0.184, delta: 0.05, tier: 'S+' },
      { champion: 'Sejuani', winRate: 0.552, pickRate: 0.548, banRate: 0.124, delta: 0.02, tier: 'S' },
      { champion: 'Viego',   winRate: 0.538, pickRate: 0.472, banRate: 0.092, delta: 0.01, tier: 'A' },
      { champion: 'Lee Sin', winRate: 0.511, pickRate: 0.412, banRate: 0.041, delta: 0.00, tier: 'A' },
      { champion: 'Maokai',  winRate: 0.467, pickRate: 0.182, banRate: 0.018, delta: -0.04, tier: 'B' },
    ],
    MID: [
      { champion: 'Azir',    winRate: 0.517, pickRate: 0.521, banRate: 0.148, delta: 0.01, tier: 'S' },
      { champion: 'Taliyah', winRate: 0.548, pickRate: 0.384, banRate: 0.121, delta: 0.06, tier: 'S' },
      { champion: 'Orianna', winRate: 0.512, pickRate: 0.412, banRate: 0.058, delta: 0.00, tier: 'A' },
      { champion: 'Ahri',    winRate: 0.524, pickRate: 0.341, banRate: 0.038, delta: 0.02, tier: 'A' },
      { champion: 'Sylas',   winRate: 0.472, pickRate: 0.218, banRate: 0.024, delta: -0.02, tier: 'B' },
    ],
    BOT: [
      { champion: "Kai'Sa",  winRate: 0.562, pickRate: 0.524, banRate: 0.148, delta: 0.03, tier: 'S' },
      { champion: 'Jinx',    winRate: 0.538, pickRate: 0.481, banRate: 0.062, delta: 0.02, tier: 'S' },
      { champion: 'Aphelios',winRate: 0.442, pickRate: 0.312, banRate: 0.084, delta: -0.05, tier: 'B' },
      { champion: 'Varus',   winRate: 0.508, pickRate: 0.284, banRate: 0.024, delta: 0.00,  tier: 'A' },
      { champion: 'Ezreal',  winRate: 0.491, pickRate: 0.218, banRate: 0.012, delta: -0.01, tier: 'B' },
    ],
    SUPPORT: [
      { champion: 'Nautilus',winRate: 0.564, pickRate: 0.512, banRate: 0.121, delta: 0.04, tier: 'S' },
      { champion: 'Rakan',   winRate: 0.528, pickRate: 0.412, banRate: 0.058, delta: 0.01, tier: 'A' },
      { champion: 'Thresh',  winRate: 0.511, pickRate: 0.384, banRate: 0.042, delta: 0.00, tier: 'A' },
      { champion: 'Renata',  winRate: 0.542, pickRate: 0.284, banRate: 0.068, delta: 0.03, tier: 'A' },
      { champion: 'Leona',   winRate: 0.472, pickRate: 0.212, banRate: 0.018, delta: -0.02, tier: 'B' },
    ],
  },
  synergies: [
    { championA: 'Vi',      championB: 'Azir',    games: 48, winRate: 0.625, note: '강한 초중반 캐리 조합' },
    { championA: "K'Sante", championB: 'Sejuani', games: 62, winRate: 0.612, note: '프론트라인 2톱 구성' },
    { championA: "Kai'Sa",  championB: 'Nautilus',games: 94, winRate: 0.598, note: '봇 킬링머신' },
    { championA: 'Taliyah', championB: 'Vi',      games: 32, winRate: 0.594, note: '초반 갱킹 특화' },
    { championA: 'Jinx',    championB: 'Rakan',   games: 41, winRate: 0.537, note: '디스인게이지 페어' },
  ],
};
