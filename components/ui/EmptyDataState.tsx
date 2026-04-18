interface EmptyDataStateProps {
  /** Optional custom title. */
  title?: string;
  /** Optional custom description. */
  description?: string;
}

/**
 * Rendered when the data provider returns an empty payload — i.e.
 * the live Riot API is unreachable and mock fallback is disabled.
 *
 * Philosophy: surface the problem honestly instead of displaying
 * fabricated or stale data. Tell the user exactly what to do to
 * fix it.
 */
export function EmptyDataState({
  title = '실시간 데이터에 연결되지 않았습니다',
  description = 'LoL Esports API 키가 설정되지 않았거나, API가 일시적으로 응답하지 않고 있어요. 아래 방법 중 하나로 해결할 수 있어요.',
}: EmptyDataStateProps) {
  return (
    <div className="hex-frame py-12 px-8 text-center">
      <div className="max-w-[580px] mx-auto">
        <svg
          viewBox="0 0 24 24"
          width="40"
          height="40"
          fill="none"
          stroke="#c8aa6e"
          strokeWidth="1.2"
          className="mx-auto mb-6 opacity-60"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5M12 16h.01" />
        </svg>
        <h2 className="text-xl mb-3">{title}</h2>
        <p className="text-gold-muted text-sm leading-relaxed mb-8">{description}</p>

        <div className="text-left space-y-5">
          <Step
            num="1"
            title="실시간 데이터 연결"
            body={
              <>
                프로젝트 루트에 <code className="font-mono text-gold">.env.local</code> 파일을
                만들고 아래 내용을 추가하세요. 서버 재시작 시 바로 반영돼요.
              </>
            }
            code="LOLESPORTS_API_KEY=your_key_here"
          />
          <Step
            num="2"
            title="Oracle's Elixir 데이터 인제스트"
            body="선수 통계, 챔피언 티어리스트는 Oracle의 히스토리컬 CSV에서 집계됩니다."
            code="npm run sync-oracle"
          />
          <Step
            num="3"
            title="또는 개발용 목업 모드"
            body="API 없이 빠르게 둘러보고 싶을 때."
            code="USE_MOCK=1 npm run dev"
          />
        </div>
      </div>
    </div>
  );
}

function Step({ num, title, body, code }: { num: string; title: string; body: React.ReactNode; code: string }) {
  return (
    <div className="flex gap-4">
      <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center font-display text-sm bg-gold text-bg-deep font-semibold">
        {num}
      </div>
      <div className="flex-1">
        <h3 className="text-base text-gold-bright mb-1">{title}</h3>
        <p className="text-sm text-gold-muted mb-2 leading-relaxed">{body}</p>
        <div className="font-mono text-xs text-gold bg-bg-deep border border-dim px-3 py-2 inline-block">
          {code}
        </div>
      </div>
    </div>
  );
}
