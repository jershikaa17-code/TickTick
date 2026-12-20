'use client';

interface CompletionCurveChartProps {
  points: { date: string; completed: number }[];
}

const WIDTH = 600;
const HEIGHT = 160;
const PADDING = 24;

export function CompletionCurveChart({ points }: CompletionCurveChartProps) {
  if (points.length === 0) return null;

  const max = Math.max(1, ...points.map((p) => p.completed));
  const stepX = (WIDTH - PADDING * 2) / Math.max(1, points.length - 1);

  function x(i: number) {
    return PADDING + i * stepX;
  }
  function y(value: number) {
    return HEIGHT - PADDING - (value / max) * (HEIGHT - PADDING * 2);
  }

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(p.completed)}`).join(' ');
  const areaPath = `${linePath} L ${x(points.length - 1)} ${HEIGHT - PADDING} L ${x(0)} ${HEIGHT - PADDING} Z`;

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Completed tasks over time">
      {/* Recessive gridlines */}
      {[0, 0.5, 1].map((fraction) => (
        <line
          key={fraction}
          x1={PADDING}
          x2={WIDTH - PADDING}
          y1={PADDING + fraction * (HEIGHT - PADDING * 2)}
          y2={PADDING + fraction * (HEIGHT - PADDING * 2)}
          stroke="var(--border)"
          strokeWidth={1}
        />
      ))}

      <path d={areaPath} fill="var(--color-brand)" opacity={0.08} />
      <path d={linePath} fill="none" stroke="var(--color-brand)" strokeWidth={2} strokeLinecap="round" />

      {points.map((p, i) => (
        <circle key={p.date} cx={x(i)} cy={y(p.completed)} r={i === points.length - 1 ? 4 : 2.5} fill="var(--color-brand)" />
      ))}

      {/* Direct label on the last point only */}
      <text
        x={x(points.length - 1)}
        y={y(points[points.length - 1].completed) - 8}
        textAnchor="end"
        fontSize="11"
        fill="var(--foreground-muted)"
      >
        {points[points.length - 1].completed}
      </text>

      {points.map((p, i) =>
        i === 0 || i === points.length - 1 || i === Math.floor(points.length / 2) ? (
          <text
            key={`label-${p.date}`}
            x={x(i)}
            y={HEIGHT - 6}
            textAnchor="middle"
            fontSize="10"
            fill="var(--foreground-muted)"
          >
            {new Date(p.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
          </text>
        ) : null,
      )}
    </svg>
  );
}
