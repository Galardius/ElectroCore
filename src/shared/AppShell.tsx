import { useEffect, useRef, useState, type ReactNode } from 'react';
import uiText from '../content/ui.he.json';
import type {
  AccentPreset,
  NavItem,
  RouteId,
  ThemeMode,
} from '../domain/types';
import { useSlidingPill } from './useSlidingPill';

const THEME_STORAGE_KEY = 'ec-theme';
const ACCENT_STORAGE_KEY = 'ec-accent';

const ACCENT_OPTIONS: Array<{ id: AccentPreset; color: string }> = [
  { id: 'orange', color: '#FF5500' },
  { id: 'cyan', color: '#06B6D4' },
  { id: 'emerald', color: '#10B981' },
  { id: 'cobalt', color: '#3B82F6' },
  { id: 'amber', color: '#F59E0B' },
  { id: 'crimson', color: '#F43F5E' },
];

const VALID_ACCENTS = new Set<AccentPreset>(ACCENT_OPTIONS.map((a) => a.id));

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return saved === 'light' ? 'light' : 'dark';
}

function getInitialAccent(): AccentPreset {
  if (typeof window === 'undefined') return 'orange';
  const saved = window.localStorage.getItem(ACCENT_STORAGE_KEY) as AccentPreset | null;
  return saved && VALID_ACCENTS.has(saved) ? saved : 'orange';
}

export interface AppShellProps {
  activeRoute?: RouteId;
  onNavigate?: (route: RouteId) => void;
  onPrefetchRoute?: (route: RouteId) => void;
  navItems?: NavItem[];
  onSwitchToMobile?: () => void;
  isForcedDesktop?: boolean;
  children: ReactNode;
}

export function AppShell({
  activeRoute = 'home',
  onNavigate,
  onPrefetchRoute,
  navItems = [],
  onSwitchToMobile,
  isForcedDesktop = false,
  children,
}: AppShellProps) {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [accent, setAccent] = useState<AccentPreset>(getInitialAccent);
  const [accentOpen, setAccentOpen] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const navPillStyle = useSlidingPill(navRef, activeRoute);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    if (accent === 'orange') {
      document.documentElement.removeAttribute('data-accent');
    } else {
      document.documentElement.setAttribute('data-accent', accent);
    }
    window.localStorage.setItem(ACCENT_STORAGE_KEY, accent);
  }, [accent]);

  useEffect(() => {
    if (!accentOpen) return undefined;

    const handlePointerDown = (e: PointerEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setAccentOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccentOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [accentOpen]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <>
      <div className="app-header-bar no-print">
        <header className="app-header">
          <button
            type="button"
            className="brand-lockup"
            onClick={() => onNavigate?.('home')}
          >
            <div className="brand-emblem" aria-hidden="true">
              <svg className="brand-mark" width="26" height="26" viewBox="0 0 32 32" fill="none">
                <path
                  d="M25.5 10.5L16 5L6.5 10.5V21.5L16 27L25.5 21.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M10.5 16H13.4L15.4 11.2L17.6 20.8L19.6 16H22.2"
                  stroke="var(--accent-orange)"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="25.5" cy="16" r="2" fill="var(--accent-orange)" />
              </svg>
            </div>
            <div className="brand-copy">
              <div className="brand-title font-tech ltr-val" dir="ltr">
                <span className="brand-word-primary">Electro</span>
                <span className="brand-word-accent">Core</span>
              </div>
              <div className="brand-sub">{uiText.brand.subtitle}</div>
            </div>
          </button>

          {navItems.length > 0 && (
            <nav
              ref={navRef}
              className="top-nav seg-control"
              aria-label={uiText.nav.ariaLabel}
            >
              <span className="seg-pill" aria-hidden="true" style={navPillStyle} />
              {navItems.map((item) => {
                const isActive = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-seg-active={isActive ? 'true' : undefined}
                    className={`nav-link seg-tab ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onMouseEnter={() => onPrefetchRoute?.(item.id)}
                    onFocus={() => onPrefetchRoute?.(item.id)}
                    onClick={() => onNavigate?.(item.id)}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="header-actions">
            {onSwitchToMobile && (
              <button
                type="button"
                className={
                  isForcedDesktop
                    ? 'btn-neu btn-neu-sm mobile-switch-btn'
                    : 'btn-neu icon-toggle'
                }
                onClick={onSwitchToMobile}
                aria-label={
                  isForcedDesktop
                    ? uiText.nav.backToMobile
                    : uiText.nav.switchToMobile
                }
                title={
                  isForcedDesktop
                    ? uiText.nav.backToMobile
                    : uiText.nav.switchToMobile
                }
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="6" y="2" width="12" height="20" rx="2.5" />
                  <path d="M12 18h.01" />
                </svg>
                {isForcedDesktop && <span>{uiText.nav.backToMobile}</span>}
              </button>
            )}

            <div ref={pickerRef} className="accent-picker-wrap">
              <button
                type="button"
                className={`btn-neu icon-toggle accent-toggle ${accentOpen ? 'active' : ''}`}
                onClick={() => setAccentOpen((prev) => !prev)}
                aria-label={uiText.theme.accentPickerLabel}
                aria-expanded={accentOpen}
                aria-haspopup="true"
                title={uiText.theme.accentPickerLabel}
              >
                <span className="accent-swatch-dot" aria-hidden="true" />
              </button>

              {accentOpen && (
                <div
                  className="u-card accent-popover"
                  role="group"
                  aria-label={uiText.theme.accentPickerLabel}
                >
                  {ACCENT_OPTIONS.map((opt) => {
                    const isSelected = opt.id === accent;
                    const label = uiText.theme.accents[opt.id];
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`accent-swatch-btn ${isSelected ? 'active' : ''}`}
                        onClick={() => {
                          setAccent(opt.id);
                          setAccentOpen(false);
                        }}
                        aria-label={label}
                        aria-pressed={isSelected}
                        title={label}
                      >
                        <span
                          className="accent-swatch-circle"
                          style={{ background: opt.color }}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn-neu icon-toggle"
              onClick={toggleTheme}
              aria-label={uiText.theme.toggleLabel}
              title={uiText.theme.toggleLabel}
            >
              {theme === 'dark' ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          </div>
        </header>
      </div>

      <main className="app-main">{children}</main>

      <footer className="app-footer font-mono no-print">
        {uiText.brand.footer.startsWith(uiText.brand.name) ? (
          <>
            <span className="ltr-val" dir="ltr">{uiText.brand.name}</span>
            {uiText.brand.footer.slice(uiText.brand.name.length)}
          </>
        ) : (
          uiText.brand.footer
        )}
      </footer>
    </>
  );
}
