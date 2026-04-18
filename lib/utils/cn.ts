import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const fmt = {
  pct: (n: number) => `${(n * 100).toFixed(1)}%`,
  pctSigned: (n: number) => `${n >= 0 ? '+' : ''}${(n * 100).toFixed(1)}%`,
  delta: (n: number) => (n >= 0 ? `+${n.toFixed(1)}` : n.toFixed(1)),
  gold: (n: number) => `${(n / 1000).toFixed(1)}k`,
  time: (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  },
};
