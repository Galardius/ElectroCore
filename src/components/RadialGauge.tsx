import React from 'react';

interface RadialGaugeProps {
  percent: number;
  size?: number;
  label?: string;
}

export const RadialGauge: React.FC<RadialGaugeProps> = ({ percent, size = 64, label }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const stroke = 6;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  const gradId = React.useId();

  return (
    <span style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--led-start)" />
            <stop offset="100%" stopColor="var(--led-end)" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
          opacity={0.45}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ filter: 'drop-shadow(0 0 6px rgba(28, 200, 255, 0.45))', transition: 'stroke-dashoffset var(--duration-slow) var(--ease-standard)' }}
        />
      </svg>
      <span
        className="mono"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: size >= 64 ? '0.88rem' : '0.74rem',
          fontWeight: 700,
        }}
      >
        <span>{clamped}%</span>
        {label && <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{label}</span>}
      </span>
    </span>
  );
};
