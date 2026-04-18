'use client';

import { useEffect, useState } from 'react';

interface LiveSnapshot {
  matchId: string;
  gameNumber: number;
  teams: { blue: { id: string }; red: { id: string } };
}

/**
 * Live indicator in the header. Polls /api/lck/live every 30s.
 * Renders nothing when no game is in progress (no dead indicator).
 */
export function LiveBadge() {
  const [live, setLive] = useState<LiveSnapshot | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch('/api/lck/live');
        if (cancelled) return;
        if (res.status === 204) { setLive(null); return; }
        if (!res.ok) { setLive(null); return; }
        const data = (await res.json()) as LiveSnapshot;
        setLive(data);
      } catch {
        if (!cancelled) setLive(null);
      }
    }

    poll();
    const id = setInterval(poll, 30_000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  if (!live) return null;

  const blueCode = (live.teams?.blue?.id ?? '').toUpperCase();
  const redCode = (live.teams?.red?.id ?? '').toUpperCase();

  return (
    <a
      href="/live"
      className="hidden sm:flex items-center gap-2 px-3 py-1.5 border border-gold-soft font-mono text-[0.7rem] tracking-wider hover:border-gold transition-colors"
    >
      <span className="w-[7px] h-[7px] bg-accent-danger rounded-full animate-pulse-red" />
      <span className="text-accent-danger font-medium">LIVE</span>
      <span className="text-gold-muted ml-1">
        {blueCode} vs {redCode} · G{live.gameNumber}
      </span>
    </a>
  );
}
