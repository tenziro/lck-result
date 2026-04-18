#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * analyze-live-game.js
 * ----------------------------------------------------------------
 * Fetches the live snapshot for a game and analyzes turning points
 * using the same heuristic as the web app. Intended for terminal
 * use during live matches or for batch post-game analysis.
 *
 * Usage:
 *   node scripts/analyze-live-game.js --game <gameId>
 *   node scripts/analyze-live-game.js --game live-game-28401 --json
 *   node scripts/analyze-live-game.js --url http://localhost:3000/api/lck/live
 *
 * Data source order:
 *   1. --url flag (fetch from a running dev server)
 *   2. --mock flag or default (read lib/mock/live-game.ts)
 *   3. --game flag with a real Riot feed URL (not wired by default)
 * ----------------------------------------------------------------
 */

const fs = require('node:fs');
const path = require('node:path');

// ---- arg parsing ------------------------------------------------

function parseArgs(argv) {
  const args = { game: null, url: null, json: false, mock: true };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--game') args.game = argv[++i];
    else if (a === '--url') { args.url = argv[++i]; args.mock = false; }
    else if (a === '--json') args.json = true;
    else if (a === '--help' || a === '-h') {
      console.log([
        'Usage: analyze-live-game.js [options]',
        '',
        'Options:',
        '  --game <id>   Target game id (matches the live snapshot)',
        '  --url <url>   Fetch from a URL (e.g. http://localhost:3000/api/lck/live)',
        '  --json        Output JSON instead of markdown',
      ].join('\n'));
      process.exit(0);
    }
  }
  return args;
}

// ---- loaders ---------------------------------------------------

function loadMockLiveGame() {
  const p = path.resolve('lib/mock/live-game.ts');
  const src = fs.readFileSync(p, 'utf8');
  const objText = src
    .replace(/import[^;]+;/g, '')
    .replace(/export const MOCK_LIVE_GAME:\s*\w+\s*=\s*/, 'module.exports = ')
    .replace(/;\s*$/, '');
  const m = {};
  // eslint-disable-next-line no-new-func
  new Function('module', objText)(m);
  return m.exports;
}

async function fetchLiveGame(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`fetch failed: ${res.status} ${res.statusText}`);
  return res.json();
}

// ---- analysis --------------------------------------------------

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function fmtGold(n) {
  const sign = n >= 0 ? '+' : '';
  return `${sign}${(n / 1000).toFixed(1)}k`;
}

function summarizeSwing(timeline) {
  if (!timeline?.length) return null;
  const first = timeline[0];
  const last = timeline[timeline.length - 1];
  const finalDiff = last.blue - last.red;
  let peakDiff = 0;
  let peakT = 0;
  for (const p of timeline) {
    if (Math.abs(p.blue - p.red) > Math.abs(peakDiff)) {
      peakDiff = p.blue - p.red;
      peakT = p.t;
    }
  }
  return {
    startT: first.t,
    endT: last.t,
    finalGoldDiff: finalDiff,
    peakGoldDiff: peakDiff,
    peakAt: peakT,
  };
}

function analyze(live) {
  const blue = live.teams.blue;
  const red = live.teams.red;
  const goldLead = blue.gold - red.gold;
  const leader = goldLead > 0 ? 'blue' : goldLead < 0 ? 'red' : 'even';
  const tps = [...(live.turningPoints || [])].sort((a, b) => a.time - b.time);
  const swing = summarizeSwing(live.goldTimeline);
  const winProb = tps.length ? tps[tps.length - 1].winProbability : 0.5;

  return {
    gameId: live.gameId,
    matchId: live.matchId,
    gameNumber: live.gameNumber,
    status: live.status,
    elapsed: fmtTime(live.gameTime),
    teams: {
      blue: { id: blue.id, kills: blue.kills, gold: blue.gold, towers: blue.towers, dragons: blue.dragons, barons: blue.barons },
      red:  { id: red.id,  kills: red.kills,  gold: red.gold,  towers: red.towers,  dragons: red.dragons,  barons: red.barons  },
    },
    goldLead: { side: leader, amount: goldLead },
    swing,
    winProb: {
      blue: Number(winProb.toFixed(3)),
      red: Number((1 - winProb).toFixed(3)),
    },
    turningPoints: tps,
  };
}

// ---- render ----------------------------------------------------

function renderMarkdown(a) {
  const lines = [];
  lines.push(`# Live game analysis · ${a.gameId}`);
  lines.push('');
  lines.push(`- Match: \`${a.matchId}\` · game ${a.gameNumber} · **${a.elapsed}** elapsed`);
  lines.push(`- Status: \`${a.status}\``);
  lines.push('');

  lines.push('## Team snapshot');
  lines.push('');
  lines.push('| Side | Team | Kills | Gold | Towers | Dragons | Barons |');
  lines.push('|------|------|-------|------|--------|---------|--------|');
  const t = a.teams;
  lines.push(`| blue | ${t.blue.id} | ${t.blue.kills} | ${t.blue.gold.toLocaleString()} | ${t.blue.towers} | ${t.blue.dragons} | ${t.blue.barons} |`);
  lines.push(`| red  | ${t.red.id}  | ${t.red.kills}  | ${t.red.gold.toLocaleString()}  | ${t.red.towers}  | ${t.red.dragons}  | ${t.red.barons}  |`);
  lines.push('');

  lines.push('## Gold');
  lines.push('');
  lines.push(`- Current lead: **${fmtGold(a.goldLead.amount)}** (${a.goldLead.side} side)`);
  if (a.swing) {
    lines.push(`- Peak lead: **${fmtGold(a.swing.peakGoldDiff)}** at ${fmtTime(a.swing.peakAt)}`);
  }
  lines.push('');

  lines.push('## Win probability');
  lines.push('');
  lines.push(`- blue: **${(a.winProb.blue * 100).toFixed(0)}%**  ·  red: **${(a.winProb.red * 100).toFixed(0)}%**`);
  lines.push('');

  lines.push('## Turning points');
  lines.push('');
  if (a.turningPoints.length === 0) {
    lines.push('_No notable turning points detected yet._');
  } else {
    a.turningPoints.forEach((tp, i) => {
      lines.push(`**${i + 1}.** \`${fmtTime(tp.time)}\` · **${tp.title}** _(${tp.type})_`);
      lines.push(`   - Team: \`${tp.team}\`  ·  Gold Δ: **${fmtGold(tp.goldDelta)}**  ·  Win prob after: **${(tp.winProbability * 100).toFixed(0)}%**`);
      lines.push(`   - ${tp.summary}`);
      lines.push('');
    });
  }

  return lines.join('\n');
}

// ---- main ------------------------------------------------------

async function main() {
  const args = parseArgs(process.argv);

  let live;
  try {
    if (args.url) {
      live = await fetchLiveGame(args.url);
    } else {
      live = loadMockLiveGame();
      if (args.game && live.gameId !== args.game) {
        console.error(`warning: mock gameId=${live.gameId} doesn't match requested ${args.game}`);
      }
    }
  } catch (err) {
    console.error('failed to load live game:', err.message);
    process.exit(1);
  }

  const analysis = analyze(live);

  if (args.json) {
    process.stdout.write(JSON.stringify(analysis, null, 2) + '\n');
  } else {
    process.stdout.write(renderMarkdown(analysis) + '\n');
  }
}

main();
