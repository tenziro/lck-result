// ============================================================
// i18n dictionary
// ============================================================
// Minimal client-side i18n. For now, only UI chrome is translated;
// match data stays in its source language (team names are Korean
// in the source, English names are available via team.name).
//
// To scale beyond this, plug in next-intl with the same keys.
// ============================================================

export type Locale = 'ko' | 'en';

export const LOCALES: Locale[] = ['ko', 'en'];

export const DICTIONARY: Record<Locale, Record<string, string>> = {
  ko: {
    'nav.dashboard':  'Dashboard',
    'nav.schedule':   'Schedule',
    'nav.standings':  'Standings',
    'nav.teams':      'Teams',
    'nav.players':    'Players',
    'nav.meta':       'Meta',
    'nav.live':       'Live',

    'hero.tagline1':   '소환사의 협곡,',
    'hero.tagline2':   '데이터로 읽는다.',
    'hero.description':
      'LCK 경기 결과, 팀 파워 레이팅, 챔피언 매치업, 라이브 게임의 터닝 포인트까지 — Riot 공식 API와 Oracle\'s Elixir 히스토리컬 데이터를 하나의 분석 레이어로.',
    'hero.cta.live':    '라이브 분석 보기',
    'hero.cta.meta':    '패치 26.07 메타',
    'hero.stat.season': 'Active season',
    'hero.stat.patch':  'Patch',
    'hero.stat.rows':   'Matches analyzed',

    'section.liveMatch':    '오늘의 매치',
    'section.standings':    'Standings',
    'section.recentMatches':'최근 경기',
    'section.metaSnapshot': '챔피언 메타 스냅샷',
    'section.features':     '분석 레이어',

    'common.viewMore':    '더 보기 →',
    'common.liveNow':     '● Live now',
    'common.loading':     '불러오는 중…',
    'common.noData':      '데이터가 없습니다.',
  },
  en: {
    'nav.dashboard':  'Dashboard',
    'nav.schedule':   'Schedule',
    'nav.standings':  'Standings',
    'nav.teams':      'Teams',
    'nav.players':    'Players',
    'nav.meta':       'Meta',
    'nav.live':       'Live',

    'hero.tagline1':   'Summoner\'s Rift,',
    'hero.tagline2':   'read through data.',
    'hero.description':
      'LCK results, team power ratings, champion matchups, and live turning points — Riot\'s official API and Oracle\'s Elixir historical data in one analysis layer.',
    'hero.cta.live':    'Watch live analysis',
    'hero.cta.meta':    'Patch 26.07 meta',
    'hero.stat.season': 'Active season',
    'hero.stat.patch':  'Patch',
    'hero.stat.rows':   'Matches analyzed',

    'section.liveMatch':    'Today\'s match',
    'section.standings':    'Standings',
    'section.recentMatches':'Recent matches',
    'section.metaSnapshot': 'Champion meta snapshot',
    'section.features':     'Analysis layers',

    'common.viewMore':    'View more →',
    'common.liveNow':     '● Live now',
    'common.loading':     'Loading…',
    'common.noData':      'No data available.',
  },
};

export function t(locale: Locale, key: string): string {
  return DICTIONARY[locale]?.[key] ?? DICTIONARY.ko[key] ?? key;
}
