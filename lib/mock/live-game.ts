import type { LiveGame } from '../types';

export const MOCK_LIVE_GAME: LiveGame = {
  matchId: 'match-2026-04-01-hle-t1',
  gameNumber: 2,
  gameId: 'live-game-28401',
  updated: '2026-04-01T18:42:12+09:00',
  gameTime: 1722,
  status: 'in_progress',
  teams: {
    blue: { id: 'hle', side: 'blue', kills: 14, gold: 42800, towers: 6, dragons: 3, barons: 1, heralds: 1 },
    red:  { id: 't1',  side: 'red',  kills: 7,  gold: 31200, towers: 2, dragons: 1, barons: 0, heralds: 1 },
  },
  goldTimeline: [
    { t: 0,    blue: 2500,  red: 2500 },
    { t: 300,  blue: 5100,  red: 4950 },
    { t: 600,  blue: 8200,  red: 7800 },
    { t: 900,  blue: 12800, red: 11900 },
    { t: 1200, blue: 18400, red: 16800 },
    { t: 1500, blue: 30100, red: 24400 },
    { t: 1722, blue: 42800, red: 31200 },
  ],
  turningPoints: [
    {
      time: 862, type: 'herald', title: 'first herald turn', team: 'hle',
      summary: 'HLE 피넛 사이드 합류 성공, 전령 확보하며 상단 포탑 플레이팅 획득',
      goldDelta: 1200, winProbability: 0.58,
    },
    {
      time: 1328, type: 'teamfight', title: 'mid tier 2 + baron setup', team: 'hle',
      summary: '미드 티어2 교전에서 4-1 교환, 바론 시야 장악',
      goldDelta: 3800, winProbability: 0.72,
    },
    {
      time: 1665, type: 'objective', title: 'baron secure · 4 kills', team: 'hle',
      summary: '바론 스틸 방어 + 한타 4킬, 승부 사실상 결정',
      goldDelta: 5200, winProbability: 0.89,
    },
  ],
  participants: [
    { team: 'hle', role: 'TOP',     player: 'Doran',   champion: 'Gnar',     kda: '3/1/4',  cs: 218, gold: 9240 },
    { team: 'hle', role: 'JUNGLE',  player: 'Peanut',  champion: 'Sejuani',  kda: '2/0/8',  cs: 148, gold: 7820 },
    { team: 'hle', role: 'MID',     player: 'Zeka',    champion: 'Taliyah',  kda: '5/1/4',  cs: 232, gold: 10100 },
    { team: 'hle', role: 'BOT',     player: 'Viper',   champion: "Kai'Sa",   kda: '4/0/3',  cs: 241, gold: 10400 },
    { team: 'hle', role: 'SUPPORT', player: 'Delight', champion: 'Nautilus', kda: '0/2/10', cs: 42,  gold: 5240 },
    { team: 't1',  role: 'TOP',     player: 'Zeus',    champion: 'Renekton', kda: '1/3/2',  cs: 204, gold: 7580 },
    { team: 't1',  role: 'JUNGLE',  player: 'Oner',    champion: 'Viego',    kda: '2/4/1',  cs: 142, gold: 6420 },
    { team: 't1',  role: 'MID',     player: 'Faker',   champion: 'Orianna',  kda: '2/2/3',  cs: 224, gold: 8120 },
    { team: 't1',  role: 'BOT',     player: 'Gumayusi',champion: 'Jinx',     kda: '2/2/1',  cs: 236, gold: 7980 },
    { team: 't1',  role: 'SUPPORT', player: 'Keria',   champion: 'Thresh',   kda: '0/3/4',  cs: 38,  gold: 4980 },
  ],
};
