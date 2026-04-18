#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * sync-oracle.js
 * ----------------------------------------------------------------
 * Ingests an Oracle's Elixir-style CSV and produces a JSON cache
 * that the rest of the app can read without re-parsing every time.
 *
 * Usage:
 *   node scripts/sync-oracle.js --csv ./samples/oracle-lck-sample.csv
 *   node scripts/sync-oracle.js --csv ./samples/oracle-lck-sample.csv --out ./lib/oracle-cache.json
 *
 * Output shape:
 *   {
 *     meta: { sourceFile, rowCount, patches, leagues, generatedAt },
 *     games: { [gameid]: { team1, team2, winner, duration, ... } },
 *     players: { [playerid]: { name, team, games, kda, avgCs, avgGold, ... } },
 *     champions: { [championName]: { wins, losses, picks, bans, byRole } }
 *   }
 * ----------------------------------------------------------------
 */

const fs = require('node:fs');
const path = require('node:path');

// ---- arg parsing ------------------------------------------------

function parseArgs(argv) {
  const args = { csv: null, out: null };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--csv') args.csv = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else if (a === '--help' || a === '-h') {
      console.log('Usage: sync-oracle.js --csv <path> [--out <path>]');
      process.exit(0);
    }
  }
  if (!args.csv) {
    console.error('error: --csv is required');
    process.exit(1);
  }
  args.out = args.out || path.resolve('lib/oracle-cache.json');
  return args;
}

// ---- tiny CSV parser -------------------------------------------
// Handles quoted fields, commas inside quotes, escaped quotes.

function parseCSV(text) {
  const rows = [];
  let field = '';
  let row = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        field += c;
      }
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (c === '\r') { /* skip */ }
      else field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function csvToObjects(csv) {
  const [header, ...body] = parseCSV(csv);
  return body
    .filter((r) => r.length > 1) // skip empty tail
    .map((row) => {
      const obj = {};
      header.forEach((key, idx) => { obj[key] = row[idx] ?? ''; });
      return obj;
    });
}

// ---- aggregation ----------------------------------------------

function num(v) {
  if (v === undefined || v === null || v === '') return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function aggregate(rows) {
  const games = {};
  const players = {};
  const champions = {};
  const patches = new Set();
  const leagues = new Set();

  for (const r of rows) {
    patches.add(r.patch);
    leagues.add(r.league);

    // Player-row only (has playerid). Team summary rows in Oracle
    // CSV have no position and we skip them here.
    if (!r.playerid) continue;

    // ---- game ----
    if (!games[r.gameid]) {
      games[r.gameid] = {
        gameid: r.gameid,
        date: r.date,
        league: r.league,
        split: r.split,
        patch: r.patch,
        duration: num(r.gamelength),
        blue: { team: null, players: [], win: false },
        red:  { team: null, players: [], win: false },
      };
    }
    const g = games[r.gameid];
    const sideKey = r.side === 'Blue' ? 'blue' : 'red';
    g[sideKey].team = r.teamname;
    g[sideKey].win = num(r.result) === 1;
    g[sideKey].players.push({
      name: r.playername,
      position: r.position,
      champion: r.champion,
      kda: [num(r.kills), num(r.deaths), num(r.assists)],
      cs: num(r.total_cs),
      gold: num(r.totalgold),
      dpm: num(r.dpm),
      visionscore: num(r.visionscore),
    });

    // ---- player ----
    if (!players[r.playerid]) {
      players[r.playerid] = {
        id: r.playerid,
        name: r.playername,
        team: r.teamname,
        position: r.position,
        games: 0, wins: 0,
        kills: 0, deaths: 0, assists: 0,
        cs: 0, gold: 0, dpm: 0,
        visionscore: 0,
        championPool: {},
      };
    }
    const p = players[r.playerid];
    p.games++;
    p.wins += num(r.result);
    p.kills += num(r.kills);
    p.deaths += num(r.deaths);
    p.assists += num(r.assists);
    p.cs += num(r.total_cs);
    p.gold += num(r.totalgold);
    p.dpm += num(r.dpm);
    p.visionscore += num(r.visionscore);
    p.championPool[r.champion] = (p.championPool[r.champion] || 0) + 1;

    // ---- champion ----
    if (!champions[r.champion]) {
      champions[r.champion] = {
        name: r.champion,
        picks: 0, wins: 0, losses: 0,
        byRole: {}, // role → {picks, wins}
      };
    }
    const c = champions[r.champion];
    c.picks++;
    if (num(r.result) === 1) c.wins++; else c.losses++;
    if (!c.byRole[r.position]) c.byRole[r.position] = { picks: 0, wins: 0 };
    c.byRole[r.position].picks++;
    if (num(r.result) === 1) c.byRole[r.position].wins++;
  }

  // ---- finalize player stats ----
  for (const p of Object.values(players)) {
    p.avgKDA = p.deaths ? (p.kills + p.assists) / p.deaths : (p.kills + p.assists);
    p.avgCs = p.games ? p.cs / p.games : 0;
    p.avgGold = p.games ? p.gold / p.games : 0;
    p.avgDpm = p.games ? p.dpm / p.games : 0;
    p.avgVisionscore = p.games ? p.visionscore / p.games : 0;
    p.winrate = p.games ? p.wins / p.games : 0;
    // Keep top 5 champions by pick count
    p.championPool = Object.entries(p.championPool)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([champion, games]) => ({ champion, games }));
    // round for readability
    p.avgKDA = Number(p.avgKDA.toFixed(2));
    p.avgCs = Math.round(p.avgCs);
    p.avgGold = Math.round(p.avgGold);
    p.avgDpm = Math.round(p.avgDpm);
    p.avgVisionscore = Number(p.avgVisionscore.toFixed(1));
    p.winrate = Number(p.winrate.toFixed(3));
  }

  // ---- finalize champion stats ----
  for (const c of Object.values(champions)) {
    c.winRate = c.picks ? Number((c.wins / c.picks).toFixed(3)) : 0;
  }

  return {
    meta: {
      rowCount: rows.length,
      gameCount: Object.keys(games).length,
      playerCount: Object.keys(players).length,
      championCount: Object.keys(champions).length,
      patches: [...patches].filter(Boolean).sort(),
      leagues: [...leagues].filter(Boolean).sort(),
      generatedAt: new Date().toISOString(),
    },
    games,
    players,
    champions,
  };
}

// ---- main ------------------------------------------------------

function main() {
  const args = parseArgs(process.argv);
  const csvPath = path.resolve(args.csv);
  if (!fs.existsSync(csvPath)) {
    console.error(`CSV not found: ${csvPath}`);
    process.exit(1);
  }

  const csv = fs.readFileSync(csvPath, 'utf8');
  const rows = csvToObjects(csv);
  console.log(`[sync-oracle] parsed ${rows.length} rows from ${path.basename(csvPath)}`);

  const result = aggregate(rows);
  const outPath = path.resolve(args.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2));

  console.log(`[sync-oracle] wrote cache → ${outPath}`);
  console.log(`  games:     ${result.meta.gameCount}`);
  console.log(`  players:   ${result.meta.playerCount}`);
  console.log(`  champions: ${result.meta.championCount}`);
  console.log(`  patches:   ${result.meta.patches.join(', ')}`);
}

main();
