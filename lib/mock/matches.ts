import type { MatchesPayload } from '../types';

export const MOCK_MATCHES: MatchesPayload = {
  updated: '2026-04-01T14:20:00+09:00',
  matches: [
    {
      id: 'match-2026-04-01-hle-t1', date: '2026-04-01', time: '17:00',
      venue: 'LoL Park', blockName: 'week 9', bestOf: 3, status: 'live',
      teamA: { id: 'hle', score: 2 }, teamB: { id: 't1', score: 1 },
      games: [
        { game: 1, winner: 'hle', duration: 2145, kills: [14, 9] },
        { game: 2, winner: 't1',  duration: 2380, kills: [8, 13] },
        { game: 3, winner: 'hle', duration: 1962, kills: [17, 6] },
      ],
    },
    {
      id: 'match-2026-04-01-geng-dk', date: '2026-04-01', time: '20:00',
      venue: 'LoL Park', blockName: 'week 9', bestOf: 3, status: 'upcoming',
      teamA: { id: 'geng', score: 0 }, teamB: { id: 'dk', score: 0 },
    },
    {
      id: 'match-2026-03-31-kt-kdf', date: '2026-03-31', time: '17:00',
      venue: 'LoL Park', blockName: 'week 9', bestOf: 3, status: 'completed',
      teamA: { id: 'kt', score: 2 }, teamB: { id: 'kdf', score: 0 },
    },
    {
      id: 'match-2026-03-31-dnf-bro', date: '2026-03-31', time: '20:00',
      venue: 'LoL Park', blockName: 'week 9', bestOf: 3, status: 'completed',
      teamA: { id: 'dnf', score: 0 }, teamB: { id: 'bro', score: 2 },
    },
    {
      id: 'match-2026-03-30-geng-hle', date: '2026-03-30', time: '17:00',
      venue: 'LoL Park', blockName: 'week 8', bestOf: 3, status: 'completed',
      teamA: { id: 'geng', score: 2 }, teamB: { id: 'hle', score: 1 },
    },
    {
      id: 'match-2026-03-30-t1-dk', date: '2026-03-30', time: '20:00',
      venue: 'LoL Park', blockName: 'week 8', bestOf: 3, status: 'completed',
      teamA: { id: 't1', score: 2 }, teamB: { id: 'dk', score: 1 },
    },
    {
      id: 'match-2026-04-02-geng-t1', date: '2026-04-02', time: '17:00',
      venue: 'LoL Park', blockName: 'week 9', bestOf: 3, status: 'upcoming',
      teamA: { id: 'geng', score: 0 }, teamB: { id: 't1', score: 0 },
    },
    {
      id: 'match-2026-04-02-hle-kdf', date: '2026-04-02', time: '20:00',
      venue: 'LoL Park', blockName: 'week 9', bestOf: 3, status: 'upcoming',
      teamA: { id: 'hle', score: 0 }, teamB: { id: 'kdf', score: 0 },
    },
    {
      id: 'match-2026-04-03-dk-dnf', date: '2026-04-03', time: '17:00',
      venue: 'LoL Park', blockName: 'week 9', bestOf: 3, status: 'upcoming',
      teamA: { id: 'dk', score: 0 }, teamB: { id: 'dnf', score: 0 },
    },
    {
      id: 'match-2026-04-03-kt-bro', date: '2026-04-03', time: '20:00',
      venue: 'LoL Park', blockName: 'week 9', bestOf: 3, status: 'upcoming',
      teamA: { id: 'kt', score: 0 }, teamB: { id: 'bro', score: 0 },
    },
  ],
};
