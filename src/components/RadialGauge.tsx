import React from 'react';

interface RadialGaugeProps {
  percent: number;
  size?: number;
  label?: string;
}

export const RadialGauge: React.FC<RadialGaugeProps> = ({ percent, size = 64, label }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const isHero = size >= 96;
  const stroke = isHero ? 10 : 6;
  const insetPad = isHero ? 10 : 0;
  const svgSize = size - insetPad * 2;
  const r = (svgSize - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  const gradId = React.useId();

  return (
    <span
      className={isHero ? 'neu-dial neu-dial-hero' : 'neu-dial'}
      style={{ width: size, height: size }}
    >
      <span className={isHero ? 'neu-dial-well' : 'neu-dial-well-sm'}>
        <svg
          aria-hidden="true"
          width={svgSize}
          height={svgSize}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--led-start)" />
              <stop offset="100%" stopColor="var(--led-end)" />
            </linearGradient>
          </defs>
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={r}
            fill="none"
            stroke="var(--surface-recessed)"
            strokeWidth={stroke}
          />
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={r}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${svgSize / 2} ${svgSize / 2})`}
            style={{
              filter: 'drop-shadow(0 0 8px rgba(28, 200, 255, 0.5))',
              transition: 'stroke-dashoffset var(--duration-slow) var(--ease-standard)',
            }}
          />
        </svg>
        <span
          className="mono neu-dial-readout"
          style={{
            fontSize: isHero ? '1.6rem' : size >= 64 ? '0.88rem' : '0.74rem',
          }}
        >
          <span>{clamped}%</span>
          {label && (
            <span className="neu-dial-label">{label}</span>
          )}
        </span>
      </span>
    </span>
  );
};
