import Link from 'next/link';
import { HexLogo } from '@/components/icons/HexLogo';

export function SiteFooter() {
  return (
    <footer className="mt-20 pt-12 pb-8 border-t border-gold-soft bg-bg-deep">
      <div className="max-w-[1280px] mx-auto px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 flex items-center justify-center bg-bg-deep border border-gold rotate-45">
              <div className="-rotate-45">
                <HexLogo size={14} />
              </div>
            </div>
            <span className="font-display text-gold-bright tracking-[0.1em]">LCK · analytics</span>
          </div>
          <p className="text-sm text-gold-muted max-w-xs leading-relaxed">
            Riot 공식 LoL Esports API와 Oracle&apos;s Elixir 스타일 히스토리컬 데이터를 함께 사용해
            LCK 경기 결과와 고급 분석을 제공하는 데이터 플랫폼.
          </p>
        </div>

        <div>
          <h4 className="text-xs text-gold mb-3">EXPLORE</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/schedule">Schedule</Link></li>
            <li><Link href="/standings">Standings</Link></li>
            <li><Link href="/teams">Teams</Link></li>
            <li><Link href="/meta">Patch meta</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs text-gold mb-3">DATA SOURCES</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="https://esports-api.lolesports.com" target="_blank" rel="noopener noreferrer">LoL Esports API</a></li>
            <li><a href="https://oracleselixir.com" target="_blank" rel="noopener noreferrer">Oracle&apos;s Elixir</a></li>
            <li><Link href="/">API docs</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs text-gold mb-3">PROJECT</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="https://github.com/NomaDamas/k-skill" target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><Link href="/">Changelog</Link></li>
            <li><Link href="/">License</Link></li>
          </ul>
        </div>
      </div>

      {/* Powered by Riot — standard attribution per Legal Jibber Jabber */}
      <div className="max-w-[1280px] mx-auto px-8 mt-10 pt-6 border-t border-dim">
        <div className="flex items-center justify-between gap-6 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="eyebrow text-[0.62rem]">Data provided by</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/riot-logo.svg"
              alt="Riot Games"
              className="h-5 w-auto opacity-70 hover:opacity-100 transition-opacity"
              style={{ filter: 'brightness(0) invert(1) opacity(0.75)' }}
            />
          </div>
          <p className="text-[0.7rem] text-gold-dark max-w-[520px] leading-relaxed">
            LCK analytics isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions
            of Riot Games or anyone officially involved in producing or managing League of Legends.
            League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc.
          </p>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-8 mt-6 pt-4 border-t border-dim flex justify-between text-xs text-gold-dark">
        <span>© 2026 LCK analytics</span>
        <span className="font-mono">v0.2.0</span>
      </div>
    </footer>
  );
}
