import { cn } from '@/lib/utils/cn';

interface TeamCrestProps {
  color: string;
  code: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-6 h-6 text-[0.6rem]',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-[72px] h-[72px] text-xl',
} as const;

export function TeamCrest({ color, code, size = 'md', className }: TeamCrestProps) {
  return (
    <div
      className={cn('team-crest font-display font-bold flex-shrink-0', SIZE_MAP[size], className)}
      style={{ background: color }}
    >
      {code}
    </div>
  );
}
