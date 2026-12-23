import { useId } from 'react';
import { cn } from '@/lib/utils';

export interface RadialGaugeProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  labelClassName?: string;
  ariaLabel?: string;
}

export function RadialGauge({
  value,
  size = 64,
  strokeWidth = 6,
  className,
  labelClassName,
  ariaLabel,
}: RadialGaugeProps) {
  const gradientId = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <span
      className={cn('relative inline-grid shrink-0 place-items-center', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={ariaLabel ?? `${clamped}%`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--pal-blue)" />
            <stop offset="100%" stopColor="var(--pal-cyan)" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--eh-surface-in)"
          strokeWidth={strokeWidth}
        />
        {clamped > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              filter: 'drop-shadow(0 0 6px var(--eh-led-hairline))',
              transition: 'stroke-dashoffset 280ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        )}
      </svg>
      <span
        className={cn(
          'num-mono pointer-events-none absolute inset-0 grid place-items-center font-bold text-[var(--eh-text)]',
          labelClassName,
        )}
        dir="ltr"
      >
        {clamped}%
      </span>
    </span>
  );
}
