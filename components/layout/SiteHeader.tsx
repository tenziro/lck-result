import Link from 'next/link';
import { HexLogo } from '@/components/icons/HexLogo';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { LiveBadge } from '@/components/layout/LiveBadge';

const NAV_ITEMS = [
  { href: '/',          label: 'Dashboard' },
  { href: '/schedule',  label: 'Schedule' },
  { href: '/standings', label: 'Standings' },
  { href: '/teams',     label: 'Teams' },
  { href: '/players',   label: 'Players' },
  { href: '/summoner',  label: 'Summoner' },
  { href: '/meta',      label: 'Meta' },
  { href: '/live',      label: 'Live' },
];

interface SiteHeaderProps {
  active?: string;
}

export function SiteHeader({ active }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-bg-deep/92 backdrop-blur-md border-b border-gold-soft">
      <div className="max-w-[1280px] mx-auto px-8 h-[68px] flex items-center justify-between gap-8">

        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center bg-bg-deep border border-gold rotate-45">
            <div className="-rotate-45">
              <HexLogo size={14} />
            </div>
          </div>
          <div className="flex flex-col leading-none">
            <span className="eyebrow text-[0.6rem] mb-0.5">
              League of Legends Champions Korea
            </span>
            <span className="font-display text-gold-bright tracking-[0.1em] text-base">
              LCK · analytics
            </span>
          </div>
        </Link>

        <nav className="flex gap-8 items-center">
          {NAV_ITEMS.map((item) => {
            const isActive = item.label === active;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative font-display text-[0.78rem] uppercase tracking-[0.2em] py-1 transition-colors
                  ${isActive ? 'text-gold-bright' : 'text-gold-muted hover:text-gold-bright'}`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-[5px] h-[5px] bg-gold rotate-45"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <LiveBadge />
          <ThemeToggle />
          <LocaleSwitcher />
        </div>

      </div>
    </header>
  );
}
