import type { ReactNode } from 'react';

export type LedState = 'mint' | 'orange' | 'red' | 'off';

export type HardwareKind = 'chamber' | 'pump' | 'motor' | 'valve';

export function LedIndicator({ state }: { state: LedState }) {
  return (
    <span className="ec-led-bezel" aria-hidden="true">
      <span className={`ec-led-bulb ec-led-bulb--${state}`} />
    </span>
  );
}

export function resolveHardwareKind(label: string): HardwareKind {
  const text = label.toLowerCase();
  if (
    text.includes('עיקור') ||
    text.includes('אוטוקלב') ||
    text.includes('קיטור') ||
    text.includes('steril') ||
    text.includes('autoclave')
  ) {
    return 'chamber';
  }
  if (
    text.includes('מים') ||
    text.includes('משאב') ||
    text.includes('שטיפה') ||
    text.includes('מדיח') ||
    text.includes('דוד') ||
    text.includes('pump') ||
    text.includes('water')
  ) {
    return 'pump';
  }
  if (
    text.includes('מעליות') ||
    text.includes('מעלונים') ||
    text.includes('מנוע') ||
    text.includes('מטבח') ||
    text.includes('מזון') ||
    text.includes('motor') ||
    text.includes('lift')
  ) {
    return 'motor';
  }
  return 'valve';
}

export function HardwareEmblem({
  kind,
  size = 18,
  className = '',
}: {
  kind: HardwareKind;
  size?: number;
  className?: string;
}): ReactNode {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: `ec-hw-emblem ${className}`.trim(),
    'aria-hidden': true as const,
  };

  switch (kind) {
    case 'chamber':
      return (
        <svg {...common}>
          <rect x="4" y="6" width="16" height="14" rx="2.5" />
          <circle cx="12" cy="13" r="3.5" />
          <path d="M12 13l2-1.8" />
          <path d="M9 3h6M12 3v3" />
        </svg>
      );
    case 'pump':
      return (
        <svg {...common}>
          <circle cx="11" cy="13" r="6.5" />
          <path d="M11 6.5h8.5v4H17" />
          <circle cx="11" cy="13" r="1.8" />
          <path d="M11 8.5v2.7M11 14.8v2.7M6.5 13h2.7M12.8 13h2.7" />
        </svg>
      );
    case 'motor':
      return (
        <svg {...common}>
          <rect x="4" y="6" width="13" height="12" rx="2" />
          <path d="M7 9h7M7 12h7M7 15h7" />
          <path d="M17 10h2.5a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H17" />
          <path d="M2 10.5v3M6 18v2M15 18v2" />
        </svg>
      );
    case 'valve':
    default:
      return (
        <svg {...common}>
          <rect x="8.5" y="3" width="7" height="5.5" rx="1.2" />
          <path d="M12 8.5V13" />
          <path d="M4 13l8 4.5L20 13v7l-8-4.5L4 20v-7z" />
        </svg>
      );
  }
}

export function TelemetryBar({
  completed,
  total,
  hasFail = false,
}: {
  completed: number;
  total: number;
  hasFail?: boolean;
}) {
  const ratio = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0;
  const tone = hasFail ? 'red' : completed >= total && total > 0 ? 'mint' : 'orange';

  return (
    <div className="ec-telemetry-bar u-inset-sm" aria-hidden="true">
      <div
        className={`ec-telemetry-fill ec-telemetry-fill--${tone}`}
        style={{ width: `${ratio}%` }}
      />
    </div>
  );
}
