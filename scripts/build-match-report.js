#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * build-match-report.js
 * ----------------------------------------------------------------
 * Produces a human-readable match report for a given date (and
 * optionally a team) by combining:
 *   - live schedule/results from /api/lck/schedule (if server is
 *     running) or directly from lib/data (mock fallback)
 *   - Oracle's Elixir historical cache (if present)
 *
 * Usage:
 *   node scripts/build-match-report.js --date 2026-04-01 --team 한화
 *   node scripts/build-match-report.js --date 2026-03-30
 *   node scripts/build-match-report.js --date 2026-03-30 --json
 *
 * Output: markdown report to stdout, or a single JSON blob with --json.
 * ----------------------------------------------------------------
 */

const fs = require('node:fs');
const path = require('node:path');

// ---- arg parsing ------------------------------------------------

function parseArgs(argv) {
  const args = { date: null, team: null, json: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--date') args.date = argv[++i];
    else if (a === '--team') args.team = argv[++i];
    else if (a === '--json') args.json = true;
    else if (a === '--help' || a === '-h') {
      console.log('Usage: build-match-report.js --date YYYY-MM-DD [--team NAME] [--json]');
      process.exit(0);
    }
  }
  if (!args.date) {
    console.error('error: --date is required (YYYY-MM-DD)');
    process.exit(1);
  }
  return args;
}

// ---- data loading ----------------------------------------------

function loadMockMatches() {
  // Read the TS mock and pluck the JSON-like object. Since this script
  // is plain Node, we mirror the exact shape of the TS mock here.
  // In a real deploy, point this at your DB / API instead.
  const mocksPath = path.resolve('lib/mock/matches.ts');
  const src = fs.readFileSync(mocksPath, 'utf8');
  // crude but effective: eval the export body
  const objText = src
    .replace(/import[^;]+;/g, '')
    .replace(/export const MOCK_MATCHES:\s*\w+\s*=\s*/, 'module.exports = ')
    .replace(/;\s*$/, '');
  const m = {};
  // eslint-disable-next-line no-new-func
  new Function('module', objText)(m);
  return m.exports;
}

function loadMockTeams() {
  const mocksPath = path.resolve('lib/mock/teams.ts');
  const src = fs.readFileSync(mocksPath, 'utf8');
  const objText = src
    .replace(/import[^;]+;/g, '')
    .replace(/export const MOCK_TEAMS:\s*\w+\s*=\s*/, 'module.exports = ')
    .replace(/;\s*$/, '');
  const m = {};
  // eslint-disable-next-line no-new-func
  new Function('module', objText)(m);
  return m.exports;
}

function loadOracleCache() {
  const p = path.resolve('lib/oracle-cache.json');
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

// ---- team alias resolver (mirrors lib/utils/team-alias.ts) -----

const ALIAS_MAP = {
  'gen.g': 'geng', 'geng': 'geng', '젠지': 'geng',
  'hle': 'hle', '한화': 'hle', '한화생명': 'hle',
  't1': 't1', 'skt t1': 't1', 'skt': 't1',
  'dk': 'dk', 'dplus': 'dk', 'dplus kia': 'dk', '디플러스 기아': 'dk', 'dwg': 'dk',
  'kt': 'kt', 'kt rolster': 'kt',
  'kdf': 'kdf', '광동': 'kdf', '광동 프릭스': 'kdf',
  'dnf': 'dnf', 'dn freecs': 'dnf',
  'bfx': 'bro', 'bnk': 'bro', 'fearx': 'bro', 'bro': 'bro',
};

function resolveTeamId(input) {
  if (!input) return null;
  const key = input.toLowerCase().trim().replace(/\s+/g, ' ');
  return ALIAS_MAP[key] || null;
}

// ---- report rendering ------------------------------------------

function fmtDuration(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function buildReport({ date, team, matches, teams, oracle }) {
  const teamById = Object.fromEntries(teams.teams.map((t) => [t.id, t]));

  // Filter matches
  let targeted = matches.matches.filter((m) => m.date === date);
  let scopedTeam = null;
  if (team) {
    const teamId = resolveTeamId(team);
    if (!teamId) {
      return { error: `unknown team: ${team}` };
    }
    scopedTeam = teamById[teamId];
    targeted = targeted.filter((m) => m.teamA.id === teamId || m.teamB.id === teamId);
  }

  const report = {
    date,
    scopedTeam: scopedTeam?.nameKo || null,
    matchCount: targeted.length,
    matches: targeted.map((m) => {
      const A = teamById[m.teamA.id];
      const B = teamById[m.teamB.id];
      return {
        id: m.id,
        status: m.status,
        block: m.blockName,
        time: m.time,
        venue: m.venue,
        bestOf: m.bestOf,
        teamA: { id: A?.id, name: A?.nameKo, score: m.teamA.score },
        teamB: { id: B?.id, name: B?.nameKo, score: m.teamB.score },
        games: m.games || [],
      };
    }),
    oracleInsights: oracle ? buildOracleInsights(oracle, targeted, teamById) : null,
  };

  return report;
}

function buildOracleInsights(oracle, matches, teamById) {
  // Look up any game in the Oracle cache matching the date
  const matchingGames = Object.values(oracle.games).filter((g) =>
    matches.some((m) => {
      return g.date === m.date;
    })
  );

  if (matchingGames.length === 0) return null;

  return {
    gamesInCache: matchingGames.length,
    topPerformers: pickTopPerformers(matchingGames).slice(0, 3),
    championsPlayed: uniqueChampions(matchingGames).length,
  };
}

function pickTopPerformers(games) {
  const all = [];
  for (const g of games) {
    for (const side of ['blue', 'red']) {
      for (const p of g[side].players) {
        const [k, d, a] = p.kda;
        const kda = d === 0 ? k + a : (k + a) / d;
        all.push({
          player: p.name,
          champion: p.champion,
          position: p.position,
          kda: `${k}/${d}/${a}`,
          kdaNumeric: Number(kda.toFixed(2)),
          cs: p.cs,
          gold: p.gold,
          dpm: p.dpm,
          won: g[side].win,
        });
      }
    }
  }
  return all.sort((a, b) => b.kdaNumeric - a.kdaNumeric);
}

function uniqueChampions(games) {
  const set = new Set();
  for (const g of games) {
    for (const side of ['blue', 'red']) {
      for (const p of g[side].players) set.add(p.champion);
    }
  }
  return [...set];
}

// ---- markdown output -------------------------------------------

function renderMarkdown(report) {
  if (report.error) return `# Error\n\n${report.error}\n`;

  const lines = [];
  lines.push(`# LCK Match Report · ${report.date}`);
  if (report.scopedTeam) lines.push(`\n_Scoped to **${report.scopedTeam}**._`);
  lines.push('');
  lines.push(`## Schedule (${report.matchCount} match${report.matchCount === 1 ? '' : 'es'})`);
  lines.push('');

  if (report.matchCount === 0) {
    lines.push('_No matches found for this date._');
  } else {
    for (const m of report.matches) {
      const status = m.status === 'live' ? '🔴 LIVE'
        : m.status === 'completed' ? '✓'
        : '•';
      lines.push(`### ${status} ${m.teamA.name} ${m.teamA.score} — ${m.teamB.score} ${m.teamB.name}`);
      lines.push(`- Time: \`${m.time}\` · ${m.venue} · BO${m.bestOf} · ${m.block}`);
      if (m.games?.length) {
        lines.push('');
        m.games.forEach((g) => {
          lines.push(`  - Game ${g.game}: ${fmtDuration(g.duration)} · kills ${g.kills[0]}–${g.kills[1]} · winner \`${g.winner}\``);
        });
      }
      lines.push('');
    }
  }

  if (report.oracleInsights) {
    lines.push('## Oracle insights');
    lines.push('');
    lines.push(`- Games in historical cache: **${report.oracleInsights.gamesInCache}**`);
    lines.push(`- Unique champions played: **${report.oracleInsights.championsPlayed}**`);
    lines.push('');
    lines.push('### Top performers (by KDA)');
    lines.push('');
    lines.push('| Player | Champion | Role | KDA | CS | DPM | Result |');
    lines.push('|--------|----------|------|-----|----|----|--------|');
    for (const p of report.oracleInsights.topPerformers) {
      lines.push(`| ${p.player} | ${p.champion} | ${p.position} | ${p.kda} (${p.kdaNumeric}) | ${p.cs} | ${p.dpm} | ${p.won ? 'W' : 'L'} |`);
    }
  } else {
    lines.push('## Oracle insights');
    lines.push('');
    lines.push('_No Oracle cache found. Run `node scripts/sync-oracle.js --csv <path>` first._');
  }

  return lines.join('\n') + '\n';
}

// ---- main ------------------------------------------------------

function main() {
  const args = parseArgs(process.argv);
  const matches = loadMockMatches();
  const teams = loadMockTeams();
  const oracle = loadOracleCache();

  const report = buildReport({
    date: args.date,
    team: args.team,
    matches,
    teams,
    oracle,
  });

  if (args.json) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  } else {
    process.stdout.write(renderMarkdown(report));
  }
}

main();
