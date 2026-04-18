'use client';

import { useEffect, useState } from 'react';
import { LOCALES, type Locale } from '@/lib/i18n/dictionary';

const STORAGE_KEY = 'lck-locale';

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'ko';
  const stored = localStorage.getItem(STORAGE_KEY) as Locale | null;
  if (stored && LOCALES.includes(stored)) return stored;
  const browserLang = navigator.language.slice(0, 2);
  if (browserLang === 'en') return 'en';
  return 'ko';
}

/**
 * Minimal locale switcher. Stores preference in localStorage.
 *
 * The rest of the site isn't wired to this yet — when next-intl or
 * similar gets installed, the selected locale here should drive
 * message lookups. Today it just sets <html lang>.
 */
export function LocaleSwitcher() {
  const [locale, setLocale] = useState<Locale>('ko');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const l = getInitialLocale();
    setLocale(l);
    document.documentElement.lang = l === 'en' ? 'en' : 'ko';
    setMounted(true);
  }, []);

  function choose(l: Locale) {
    setLocale(l);
    document.documentElement.lang = l === 'en' ? 'en' : 'ko';
    localStorage.setItem(STORAGE_KEY, l);
  }

  if (!mounted) {
    return <div className="h-8 w-[72px]" aria-hidden="true" />;
  }

  return (
    <div
      role="radiogroup"
      aria-label="Language"
      className="flex items-center border border-gold-soft"
    >
      {LOCALES.map((l) => (
        <button
          key={l}
          role="radio"
          aria-checked={locale === l}
          onClick={() => choose(l)}
          type="button"
          className={`px-2.5 h-8 font-mono text-[0.7rem] tracking-wider uppercase transition-colors
            ${locale === l ? 'bg-gold text-bg-deep' : 'text-gold-muted hover:text-gold'}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
