#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * generate-sample-csv.js
 * ----------------------------------------------------------------
 * Deterministic generator for a full-season Oracle's-Elixir-shaped
 * CSV covering every LCK team. Use when the real Oracle dataset is
 * not available locally — produces plausible per-player match rows
 * so sync-oracle can build a cache where every team has records.
 *
 * Usage:
 *   node scripts/generate-sample-csv.js
 *   node scripts/generate-sample-csv.js --out ./samples/oracle-lck-sample.csv
 *
 * Shape:
 *   - Double round-robin across 10 LCK teams (90 matches, 900 rows)
 *   - Winners biased by team power rating + bounded random noise
 *   - Seeded RNG → same output every run
 * ----------------------------------------------------------------
 */

const fs = require('node:fs');
const path = require('node:path');

// ---- args -------------------------------------------------------

function parseArgs(argv) {
  const args = { out: path.resolve('samples/oracle-lck-sample.csv'), seed: 42 };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') args.out = path.resolve(argv[++i]);
    else if (a === '--seed') args.seed = Number(argv[++i]) || 42;
    else if (a === '--help' || a === '-h') {
      console.log('Usage: generate-sample-csv.js [--out <path>] [--seed <n>]');
      process.exit(0);
    }
  }
  return args;
}

// ---- deterministic RNG (mulberry32) -----------------------------

function makeRng(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6D2B79F5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- teams & rosters (kept in sync with lib/mock/teams.ts) ------

const TEAMS = [
  { id: 'geng', name: 'Gen.G',              power: 1842, roster: [
    { pos: 'top', name: 'Kiin',      mains: ["K'Sante", 'Gnar', 'Renekton'] },
    { pos: 'jng', name: 'Canyon',    mains: ['Vi', 'Viego', 'Sejuani'] },
    { pos: 'mid', name: 'Chovy',     mains: ['Azir', 'Orianna', 'Sylas'] },
    { pos: 'bot', name: 'Ruler',     mains: ['Aphelios', "Kai'Sa", 'Jinx'] },
    { pos: 'sup', name: 'Duro',      mains: ['Rakan', 'Nautilus', 'Rell'] },
  ]},
  { id: 'hle',  name: 'Hanwha Life Esports', power: 1784, roster: [
    { pos: 'top', name: 'Doran',   mains: ['Gnar', 'Jax', 'Aatrox'] },
    { pos: 'jng', name: 'Peanut',  mains: ['Sejuani', 'Maokai', 'Vi'] },
    { pos: 'mid', name: 'Zeka',    mains: ['Taliyah', 'Akali', 'Azir'] },
    { pos: 'bot', name: 'Viper',   mains: ["Kai'Sa", 'Varus', 'Jhin'] },
    { pos: 'sup', name: 'Delight', mains: ['Nautilus', 'Renata', 'Lulu'] },
  ]},
  { id: 't1',   name: 'T1',                  power: 1741, roster: [
    { pos: 'top', name: 'Zeus',     mains: ['Renekton', 'Jax', 'Gnar'] },
    { pos: 'jng', name: 'Oner',     mains: ['Viego', 'Wukong', 'Vi'] },
    { pos: 'mid', name: 'Faker',    mains: ['Orianna', 'Azir', 'Corki'] },
    { pos: 'bot', name: 'Gumayusi', mains: ['Jinx', "Kai'Sa", 'Aphelios'] },
    { pos: 'sup', name: 'Keria',    mains: ['Thresh', 'Nautilus', 'Rakan'] },
  ]},
  { id: 'dk',   name: 'Dplus KIA',           power: 1698, roster: [
    { pos: 'top', name: 'Siwoo',     mains: ['Camille', 'Jax', 'Aatrox'] },
    { pos: 'jng', name: 'Lucid',     mains: ['Lee Sin', 'Viego', 'Sejuani'] },
    { pos: 'mid', name: 'Showmaker', mains: ['Ahri', 'Azir', 'Sylas'] },
    { pos: 'bot', name: 'Aiming',    mains: ['Varus', 'Jinx', 'Ezreal'] },
    { pos: 'sup', name: 'Kellin',    mains: ['Renata', 'Thresh', 'Lulu'] },
  ]},
  { id: 'kt',   name: 'KT Rolster',          power: 1652, roster: [
    { pos: 'top', name: 'PerfecT', mains: ['Jax', 'Gnar', 'Renekton'] },
    { pos: 'jng', name: 'Cuzz',    mains: ['Xin Zhao', 'Sejuani', 'Maokai'] },
    { pos: 'mid', name: 'Bdd',     mains: ['Corki', 'Azir', 'Sylas'] },
    { pos: 'bot', name: 'Deft',    mains: ['Ezreal', 'Jinx', "Kai'Sa"] },
    { pos: 'sup', name: 'Peter',   mains: ['Braum', 'Nautilus', 'Lulu'] },
  ]},
  { id: 'kdf',  name: 'Kwangdong Freecs',    power: 1584, roster: [
    { pos: 'top', name: 'DuDu',     mains: ['Aatrox', 'Gnar', 'Camille'] },
    { pos: 'jng', name: 'YoungJae', mains: ['Maokai', 'Sejuani', 'Vi'] },
    { pos: 'mid', name: 'BuLLDoG',  mains: ['Yone', 'Akali', 'Sylas'] },
    { pos: 'bot', name: 'Taeyoon',  mains: ['Lucian', 'Varus', 'Ezreal'] },
    { pos: 'sup', name: 'Jun',      mains: ['Nami', 'Lulu', 'Rakan'] },
  ]},
  { id: 'drx',  name: 'DRX',                 power: 1512, roster: [
    { pos: 'top', name: 'Rascal',  mains: ['Jayce', 'Gnar', 'Jax'] },
    { pos: 'jng', name: 'Sponge',  mains: ['Wukong', 'Viego', 'Sejuani'] },
    { pos: 'mid', name: 'Kyeahoo', mains: ['Sylas', 'Orianna', 'Akali'] },
    { pos: 'bot', name: 'DeokDam', mains: ['Jhin', 'Varus', 'Aphelios'] },
    { pos: 'sup', name: 'BeryL',   mains: ['Bard', 'Rakan', 'Nautilus'] },
  ]},
  { id: 'dnf',  name: 'DN FREECS',           power: 1521, roster: [
    { pos: 'top', name: 'Rich',   mains: ['Fiora', 'Jax', 'Camille'] },
    { pos: 'jng', name: 'Willer', mains: ['Nidalee', 'Viego', 'Lee Sin'] },
    { pos: 'mid', name: 'FATE',   mains: ['Sylas', 'Ahri', 'Azir'] },
    { pos: 'bot', name: 'Teddy',  mains: ['Xayah', 'Jinx', 'Varus'] },
    { pos: 'sup', name: 'Pleata', mains: ['Leona', 'Nautilus', 'Thresh'] },
  ]},
  { id: 'bro',  name: 'BNK FearX',           power: 1476, roster: [
    { pos: 'top', name: 'Clear',  mains: ['Ornn', 'Gnar', 'Aatrox'] },
    { pos: 'jng', name: 'Raptor', mains: ['Diana', 'Viego', 'Wukong'] },
    { pos: 'mid', name: 'Clozer', mains: ['Akali', 'Sylas', 'Orianna'] },
    { pos: 'bot', name: 'Diable', mains: ['Zeri', 'Jinx', 'Varus'] },
    { pos: 'sup', name: 'Rebel',  mains: ['Lulu', 'Nautilus', 'Rakan'] },
  ]},
  { id: 'ns',   name: 'Nongshim RedForce',   power: 1448, roster: [
    { pos: 'top', name: 'DnDn',   mains: ['Gragas', 'Aatrox', 'Jax'] },
    { pos: 'jng', name: 'Sylvie', mains: ['Poppy', 'Maokai', 'Sejuani'] },
    { pos: 'mid', name: 'Quad',   mains: ['LeBlanc', 'Ahri', 'Corki'] },
    { pos: 'bot', name: 'Jiwoo',  mains: ['Senna', 'Varus', 'Ezreal'] },
    { pos: 'sup', name: 'Peter',  mains: ['Tahm Kench', 'Nautilus', 'Lulu'] },
  ]},
];

// ---- CSV header -------------------------------------------------
// Only columns read by scripts/sync-oracle.js; unused columns are
// ignored by the parser, so a slim header keeps the file compact.

const HEADER = [
  'gameid', 'date', 'league', 'split', 'patch', 'side', 'position',
  'playername', 'playerid', 'teamname', 'teamid', 'champion',
  'gamelength', 'result',
  'kills', 'deaths', 'assists',
  'total_cs', 'totalgold', 'dpm', 'visionscore',
];

// ---- helpers ----------------------------------------------------

function pad(n, w = 2) { return String(n).padStart(w, '0'); }

function dateForMatch(i) {
  // Spread 90 games across roughly 2026-01-15 → 2026-04-15 (13 weeks).
  const start = new Date(Date.UTC(2026, 0, 15)); // Jan 15
  const d = new Date(start.getTime() + i * 24 * 3600 * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

function winProbability(a, b) {
  // Logistic on power-rating gap (~400 = 10x odds, Elo-ish).
  return 1 / (1 + Math.pow(10, (b.power - a.power) / 400));
}

function roleStats(pos, isWin, rng) {
  // Rough per-role profiles → (kills, deaths, assists, cs, gold, dpm, vision).
  const base = {
    top: { k: 3, d: 3, a: 4,  cs: 270, gold: 12500, dpm: 500, vs: 35 },
    jng: { k: 4, d: 3, a: 7,  cs: 180, gold: 11800, dpm: 380, vs: 45 },
    mid: { k: 4, d: 2, a: 5,  cs: 265, gold: 13000, dpm: 620, vs: 38 },
    bot: { k: 5, d: 2, a: 5,  cs: 305, gold: 14000, dpm: 700, vs: 32 },
    sup: { k: 1, d: 3, a: 10, cs: 40,  gold: 9000,  dpm: 180, vs: 80 },
  }[pos];

  const jitter = (v, pct) => Math.max(0, Math.round(v * (1 + (rng() - 0.5) * pct)));
  const winMul = isWin ? 1.15 : 0.85;

  return {
    kills:       jitter(base.k * (isWin ? 1.4 : 0.7), 0.6),
    deaths:      jitter(base.d * (isWin ? 0.7 : 1.4), 0.5),
    assists:     jitter(base.a * winMul, 0.4),
    total_cs:    jitter(base.cs * winMul, 0.15),
    totalgold:   jitter(base.gold * winMul, 0.15),
    dpm:         jitter(base.dpm * winMul, 0.2),
    visionscore: jitter(base.vs * winMul, 0.25),
  };
}

function pickChampion(mains, rng) {
  return mains[Math.floor(rng() * mains.length)];
}

// ---- main -------------------------------------------------------

function main() {
  const args = parseArgs(process.argv);
  const rng = makeRng(args.seed);

  const rows = [HEADER.join(',')];
  let matchIdx = 0;

  // Double round-robin: every ordered pair plays once as blue/red.
  for (let i = 0; i < TEAMS.length; i++) {
    for (let j = 0; j < TEAMS.length; j++) {
      if (i === j) continue;
      const blue = TEAMS[i];
      const red = TEAMS[j];

      const gameid = `LCK-2026-${pad(matchIdx + 1, 3)}`;
      const date = dateForMatch(matchIdx);
      const duration = 1800 + Math.floor(rng() * 1200); // 30–50 min
      const patch = `26.${pad(Math.min(11, 1 + Math.floor(matchIdx / 10)))}`;
      const pBlue = winProbability(blue, red);
      const blueWins = rng() < pBlue;

      for (const side of ['Blue', 'Red']) {
        const team = side === 'Blue' ? blue : red;
        const isWin = side === 'Blue' ? blueWins : !blueWins;
        for (const p of team.roster) {
          const s = roleStats(p.pos, isWin, rng);
          const champion = pickChampion(p.mains, rng);
          rows.push([
            gameid, date, 'LCK', 'Spring', patch, side, p.pos,
            p.name, `oe:player:${team.id}-${p.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
            team.name, `oe:team:${team.id}`, champion,
            duration, isWin ? 1 : 0,
            s.kills, s.deaths, s.assists,
            s.total_cs, s.totalgold, s.dpm, s.visionscore,
          ].map((v) => {
            const str = String(v);
            return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
          }).join(','));
        }
      }
      matchIdx++;
    }
  }

  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, rows.join('\n') + '\n');

  console.log(`[generate-sample-csv] wrote ${rows.length - 1} rows across ${matchIdx} games`);
  console.log(`  → ${args.out}`);
}

main();
