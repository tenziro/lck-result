# LCK Analytics

> LCK 경기 결과와 고급 분석을 한 화면에. Riot 공식 LoL Esports API와 Oracle's Elixir 스타일 히스토리컬 데이터를 함께 사용하는 Next.js 기반 데이터 플랫폼.

[NomaDamas/k-skill](https://github.com/NomaDamas/k-skill)의 `lck-analytics` 스킬 스펙을 참고해 만든 프론트엔드 애플리케이션입니다.

---

## 무엇을 할 수 있나

- **날짜별 LCK 경기 결과 조회** — Riot 공식 `getSchedule` 엔드포인트 기반
- **팀 alias 정규화** — `한화`, `HLE`, `SKT T1`, `DN FREECS`, `광동 프릭스` 같은 다양한 이름 표기를 한 팀 ID로 통일
- **해당 날짜 기준 현재 순위 조회** — 스프링/서머 스플릿별 스탠딩
- **라이브 게임 스냅샷** — 킬 / 골드 / 오브젝트 / 참가자 정보 (livestats feed)
- **터닝 포인트 추정** — 골드 스윙, 오브젝트 변화, 한타 결과를 휴리스틱으로 감지
- **Oracle's Elixir 스타일 분석**
  - 팀 파워 레이팅
  - 챔피언 매치업 / 시너지
  - 패치별 메타 요약과 티어리스트

---

## 기술 스택

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** with custom Hextech design tokens
- **SVG 커스텀 차트** (라이브러리 의존성 없음)
- 서버 컴포넌트 + ISR 캐싱으로 API 호출 최소화

---

## 프로젝트 구조

```
lck-analytics/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # 홈 대시보드
│   ├── schedule/                 # 일정 · 결과
│   │   └── [id]/                 # 매치 상세 리포트 (동적 라우트)
│   ├── standings/                # 순위
│   ├── teams/                    # 팀 목록
│   │   └── [id]/                 # 팀 상세
│   ├── players/                  # 선수 목록 (라인별 정렬)
│   │   └── [slug]/               # 선수 상세 (KDA, 챔피언 풀, 경기 로그)
│   ├── meta/                     # 패치 메타 · 티어리스트
│   ├── live/                     # 라이브 경기 분석
│   └── api/
│       └── lck/
│           ├── summary/          # getLckSummary 스펙 REST 엔드포인트
│           ├── schedule/
│           ├── teams/
│           └── live/
├── components/
│   ├── layout/                   # SiteHeader, SiteFooter, PageHero
│   │                             # ThemeToggle, LocaleSwitcher
│   ├── ui/                       # TeamCrest 등 재사용 요소
│   ├── icons/                    # HexLogo, HexOrnament
│   ├── dashboard/                # 홈 전용
│   ├── meta/                     # 메타 페이지 클라이언트
│   └── live/                     # GoldChart
├── lib/
│   ├── types.ts                  # 도메인 타입 정의
│   ├── data.ts                   # 데이터 프로바이더 (mock ↔ live 스위칭)
│   ├── oracle.ts                 # Oracle 캐시 리더
│   ├── api/
│   │   ├── lolesports.ts         # LoL Esports API 클라이언트
│   │   └── adapter.ts            # API 응답 → 도메인 타입 어댑터
│   ├── i18n/
│   │   └── dictionary.ts         # ko/en 번역 테이블
│   ├── mock/                     # 목업 데이터
│   └── utils/
│       ├── cn.ts                 # className + formatter
│       └── team-alias.ts         # 팀 alias 정규화 테이블
├── scripts/                      # Oracle 데이터 파이프라인
│   ├── sync-oracle.js            # CSV → JSON 캐시
│   ├── build-match-report.js     # 날짜별 매치 리포트 생성
│   └── analyze-live-game.js      # 라이브 게임 CLI 분석
├── samples/
│   └── oracle-lck-sample.csv     # Oracle's Elixir 스타일 샘플 데이터
├── tailwind.config.ts            # Hextech 디자인 토큰
└── ...
```

---

## 시작하기

### 1. 설치

```bash
git clone https://github.com/YOUR_USERNAME/lck-analytics.git
cd lck-analytics
npm install
```

### 2. 환경 설정 (선택)

기본값으로 목업 데이터가 들어 있어서 **추가 설정 없이 바로 실행됩니다**.

실제 Riot API에서 데이터를 받고 싶으면:

```bash
cp .env.example .env.local
```

편집 후:

```bash
USE_MOCK_DATA=0
LOLESPORTS_API_KEY=your_key_here
```

### 3. 개발 서버

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) 에서 확인.

### 4. 프로덕션 빌드

```bash
npm run build
npm run start
```

---

## Oracle's Elixir 데이터 파이프라인

선수/챔피언 레벨 분석은 Oracle's Elixir 스타일 CSV에서 집계됩니다. 세 개의 파이프라인 스크립트가 있어요.

### 1. CSV 인제스트

```bash
# 번들된 샘플로 테스트
npm run sync-oracle

# 커스텀 CSV로 실행
node scripts/sync-oracle.js --csv ./your-data.csv
```

`lib/oracle-cache.json`에 정규화된 캐시가 생성되고, 이후 `/players` 페이지에서 바로 읽어요.

실제 데이터는 [oracleselixir.com/tools/downloads](https://oracleselixir.com/tools/downloads)에서 받을 수 있어요.

### 2. 매치 리포트 생성

날짜별(또는 팀별) 마크다운 리포트를 터미널로 뽑아냅니다.

```bash
node scripts/build-match-report.js --date 2026-03-30
node scripts/build-match-report.js --date 2026-03-30 --team 한화
node scripts/build-match-report.js --date 2026-03-30 --json
```

Oracle 캐시가 있으면 **KDA 순 top performers** 테이블까지 포함됩니다.

### 3. 라이브 게임 분석

```bash
node scripts/analyze-live-game.js

# 실행 중인 서버에서 fetch
node scripts/analyze-live-game.js --url http://localhost:3000/api/lck/live
```

골드 리드, 승률, 터닝 포인트를 마크다운으로 출력합니다. `--json`으로 기계 읽기용 출력도 가능.

---

## 테마 & 언어

### 다크/라이트 모드

우상단의 해/달 아이콘으로 토글. `localStorage`에 저장되고 첫 페인트 전에 적용돼서 깜빡임이 없어요.

- **다크 (기본)** — Hextech 느낌의 네이비 + 금색. 사이트 아이덴티티.
- **라이트** — 양피지 베이스 + 딥 골드 잉크. 밝은 환경에서 긴 읽기용.

팀 컬러와 금색 액센트는 두 모드에서 동일하게 유지돼서 브랜드 일관성이 깨지지 않아요.

### 국제화 (i18n)

한국어(기본) / 영어 준비가 들어있어요. `lib/i18n/dictionary.ts`에 메시지 키가 정의돼 있고, 헤더의 `KO / EN` 토글로 전환합니다.

```typescript
import { t } from '@/lib/i18n/dictionary';

t('ko', 'nav.dashboard');   // → 'Dashboard'
t('en', 'hero.tagline1');   // → "Summoner's Rift,"
```

현재는 UI chrome만 매핑돼 있고, 전체 적용은 `next-intl` 같은 라이브러리로 확장할 수 있게 키 구조를 맞춰뒀어요.

---

## 실시간 모드 vs 목업 모드

v0.2부터는 **실시간이 기본값**이에요. 목업은 opt-in이고 개발 편의 전용.

| 환경변수 | 동작 |
|----------|------|
| *(기본)* | LoL Esports API + Oracle 캐시에서 실시간으로 읽음. 접속 실패 시 **빈 상태 UI** 표시 — 가짜 데이터 절대 안 뜸. |
| `USE_MOCK=1` | 번들된 목업 데이터 사용. API 키 없이도 전체 기능 미리보기. |

**라이브 API가 실패하면** 각 페이지가 `EmptyDataState` 컴포넌트를 렌더해서 (a) API 키 설정 방법, (b) Oracle CSV 인제스트 방법, (c) 목업 모드 전환 방법을 친절하게 안내해요.

---

## REST API

서버 컴포넌트 외에 REST 엔드포인트도 노출합니다.

### LoL Esports (프로 경기)

| Endpoint | 설명 |
|----------|------|
| `GET /api/lck/summary?date=2026-04-01&team=한화&standings=1` | 문서 스펙의 `getLckSummary` |
| `GET /api/lck/schedule` | 전체 매치 일정 |
| `GET /api/lck/teams` | 팀 목록 + 로스터 |
| `GET /api/lck/live` | 진행 중인 라이브 게임 스냅샷 |

### Riot Games (개인 소환사) — 신규 v0.3

| Endpoint | 설명 |
|----------|------|
| `GET /api/summoner?id=Name%23TAG&region=kr&matches=5` | Riot ID로 소환사 스냅샷 (랭크 + 최근 경기) |

**Riot Games API는 LoL Esports API와 다른 키**를 사용해요. [developer.riotgames.com](https://developer.riotgames.com)에서 발급받고 `RIOT_API_KEY=RGAPI-...` 형태로 `.env.local`에 넣으세요.

사이트의 `/summoner` 페이지가 이 API를 쓰고, UI에서 바로 검색할 수 있어요.

### 예시

```bash
curl "http://localhost:3000/api/lck/summary?date=2026-04-01&team=한화&standings=1"
```

```json
{
  "date": "2026-04-01",
  "team": { "id": "hle", "name": "Hanwha Life Esports", ... },
  "matches": [...],
  "standings": [...],
  "patch": "26.07"
}
```

---

## 아키텍처 노트

### 데이터 소스 스위칭

`lib/data.ts`가 유일한 데이터 진입점입니다. `USE_MOCK_DATA` 환경변수로 목업과 실제 API를 스위치할 수 있어요.

```typescript
// lib/data.ts
function useMock(): boolean {
  return process.env.USE_MOCK_DATA !== '0';
}

export async function getMatches(): Promise<MatchesPayload> {
  if (useMock()) return MOCK_MATCHES;
  const raw = await LolEsportsAPI.getSchedule(LCK_LEAGUE_ID);
  return { updated: new Date().toISOString(), matches: raw.schedule.events.map(adaptScheduleEvent).filter(Boolean) };
}
```

덕분에 개발/테스트는 외부 의존성 없이 목업으로 돌리고, 프로덕션만 실제 API를 쓰는 구조가 가능합니다.

### 팀 alias 정규화

LCK 팀은 연도별/스폰서별로 이름이 여러 개예요 (`SKT T1` → `T1`, `DWG` → `Dplus KIA` 등). `lib/utils/team-alias.ts`의 `resolveTeamId()`가 한/영/구명칭을 모두 한 팀 ID로 매핑합니다.

```typescript
resolveTeamId('한화')    // → 'hle'
resolveTeamId('SKT T1')  // → 't1'
resolveTeamId('DWG')     // → 'dk'
```

### 터닝 포인트 휴리스틱

라이브 feed는 이벤트 라벨을 직접 주지 않아요. `lib/api/adapter.ts`가 프레임 간 차이에서 이벤트를 추론합니다:

1. **골드 스윙** — 30초 창에서 2k 이상 변화 → 한타 판정
2. **오브젝트 변화** — 바론/드래곤/타워 카운트 증가
3. **승률 추정** — 골드/타워/드래곤/바론 차이를 입력으로 하는 로지스틱 함수

VOD/GRID 수준의 정밀 분석만큼 정확하지는 않지만, 지금 이 순간 어느 쪽으로 기울고 있는지 빠르게 읽을 수 있어요.

### ISR 캐싱

Next.js의 `revalidate` 옵션으로 각 엔드포인트별 캐시 수명을 다르게 설정했어요:

- 스케줄: 60초
- 스탠딩: 5분
- 토너먼트 목록: 1시간
- 라이브 프레임: 10초

Riot API 쿼터를 아끼면서도 사용자한테는 충분히 실시간에 가까운 경험을 줍니다.

---

## 배포

### Vercel (권장)

1. GitHub에 푸시
2. [vercel.com](https://vercel.com/new) 에서 import
3. Environment Variables에 `USE_MOCK_DATA=0`, `LOLESPORTS_API_KEY=xxx` 추가
4. Deploy

### 다른 플랫폼

`npm run build` 뒤 `npm run start`로 돌릴 수 있는 어떤 Node.js 호스팅도 지원해요. Docker, AWS Amplify, Netlify 등.

---

## 주의사항

- Riot의 LoL Esports API는 공식 문서화가 완전하지 않고, 퍼블릭 API 키는 회전될 수 있어요. 프로덕션에서는 `LOLESPORTS_API_KEY`를 직접 관리하세요.
- 터닝 포인트 분석은 라이브 스냅샷 기반 휴리스틱이라, VOD 레벨 정밀 분석과 동일하지 않습니다.
- 히스토리컬 분석 품질은 Oracle-style CSV 샘플 수에 크게 좌우됩니다. (현재 리포에는 목업만 포함)
- **이 프로젝트는 Riot Games 또는 LCK와 공식적으로 관련이 없습니다.** 팬 프로젝트입니다.

---

## 라이선스

MIT

## Credits

- 원 스킬 스펙: [NomaDamas/k-skill](https://github.com/NomaDamas/k-skill) — `jerjangmin` 원작
- 데이터: [LoL Esports API](https://esports-api.lolesports.com), [Oracle's Elixir](https://oracleselixir.com)
