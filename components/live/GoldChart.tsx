import type { GoldPoint, TurningPoint } from '@/lib/types';

interface GoldChartProps {
  timeline: GoldPoint[];
  turningPoints: TurningPoint[];
  blueColor: string;
  redColor: string;
}

export function GoldChart({ timeline, turningPoints, blueColor, redColor }: GoldChartProps) {
  const W = 900;
  const H = 280;
  const PAD = { top: 20, right: 20, bottom: 40, left: 60 };

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const maxT = Math.max(...timeline.map((p) => p.t));
  const maxGold = Math.max(...timeline.flatMap((p) => [p.blue, p.red]));
  const minGold = 0;

  const x = (t: number) => PAD.left + (t / maxT) * innerW;
  const y = (g: number) => PAD.top + innerH - ((g - minGold) / (maxGold - minGold)) * innerH;

  const bluePath = timeline
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)},${y(p.blue).toFixed(1)}`)
    .join(' ');
  const redPath = timeline
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)},${y(p.red).toFixed(1)}`)
    .join(' ');

  // Fill area for the leading team
  const diffArea =
    timeline
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)},${y(p.blue).toFixed(1)}`)
      .join(' ') +
    ' ' +
    [...timeline]
      .reverse()
      .map((p) => `L${x(p.t).toFixed(1)},${y(p.red).toFixed(1)}`)
      .join(' ') +
    ' Z';

  const timeTicks = [0, 300, 600, 900, 1200, 1500, 1800].filter((t) => t <= maxT);
  const goldTicks = [10000, 20000, 30000, 40000].filter((g) => g <= maxGold);

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="min-w-[600px]">
        <defs>
          <linearGradient id="goldDiff" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={blueColor} stopOpacity="0.15" />
            <stop offset="100%" stopColor={blueColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grid */}
        {goldTicks.map((g) => (
          <g key={g}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(g)}
              y2={y(g)}
              stroke="#1e2a3f"
              strokeWidth="0.5"
              strokeDasharray="2,3"
            />
            <text x={PAD.left - 8} y={y(g) + 4} fill="#785a28" fontSize="10" fontFamily="JetBrains Mono" textAnchor="end">
              {(g / 1000).toFixed(0)}k
            </text>
          </g>
        ))}

        {/* Time axis */}
        {timeTicks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={PAD.top} y2={H - PAD.bottom} stroke="#1e2a3f" strokeWidth="0.5" />
            <text x={x(t)} y={H - PAD.bottom + 18} fill="#785a28" fontSize="10" fontFamily="JetBrains Mono" textAnchor="middle">
              {String(Math.floor(t / 60)).padStart(2, '0')}:00
            </text>
          </g>
        ))}

        {/* Diff area */}
        <path d={diffArea} fill="url(#goldDiff)" />

        {/* Gold lines */}
        <path d={redPath} stroke={redColor} strokeWidth="2" fill="none" />
        <path d={bluePath} stroke={blueColor} strokeWidth="2" fill="none" />

        {/* Turning points */}
        {turningPoints.map((tp, i) => (
          <g key={i}>
            <line
              x1={x(tp.time)}
              x2={x(tp.time)}
              y1={PAD.top}
              y2={H - PAD.bottom}
              stroke="#c8aa6e"
              strokeWidth="0.5"
              strokeDasharray="3,3"
              opacity="0.5"
            />
            <circle
              cx={x(tp.time)}
              cy={PAD.top + 10}
              r="5"
              fill="#c8aa6e"
              stroke="#091428"
              strokeWidth="1.5"
            />
            <text
              x={x(tp.time)}
              y={PAD.top + 4}
              fill="#f0e6d2"
              fontSize="9"
              fontFamily="JetBrains Mono"
              textAnchor="middle"
              fontWeight="500"
            >
              {i + 1}
            </text>
          </g>
        ))}

        {/* Legend */}
        <g transform={`translate(${PAD.left}, ${H - 10})`}>
          <circle cx="6" cy="0" r="4" fill={blueColor} />
          <text x="16" y="3" fill="#c8aa6e" fontSize="10" fontFamily="JetBrains Mono">
            blue side
          </text>
          <circle cx="100" cy="0" r="4" fill={redColor} />
          <text x="110" y="3" fill="#c8aa6e" fontSize="10" fontFamily="JetBrains Mono">
            red side
          </text>
        </g>
      </svg>
    </div>
  );
}
