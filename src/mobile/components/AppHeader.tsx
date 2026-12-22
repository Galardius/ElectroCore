import { useState, type ReactNode } from 'react';
import {
  Bell,
  BookMarked,
  CalendarDays,
  ChevronLeft,
  ClipboardCheck,
  Clock,
  Cpu,
  Layers,
  Mic,
  Moon,
  Phone,
  ScanBarcode,
  Search,
  Sun,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { HomeSnapshot, SearchHitKind, SearchResultItem } from '../types/homeBridge';

export interface AppHeaderProps {
  snapshot: HomeSnapshot;
  isWideScreen: boolean;
  navSlot?: ReactNode;
  searchQuery: string;
  searchResults: SearchResultItem[];
  voiceRecording: boolean;
  onSearchChange: (query: string) => void;
  onSearchBlur: (query: string) => void;
  onClearSearch: () => void;
  onClearHistory: () => void;
  onSelectResult: (item: SearchResultItem) => void;
  onToggleTheme: () => void;
  onOpenProfile: () => void;
  onOpenAlerts: () => void;
  onOpenScanner: () => void;
  onToggleVoice: () => void;
}

function SearchIcon({ kind }: { kind: SearchHitKind }) {
  const cls = 'size-[var(--icon-md)] shrink-0 text-[var(--eh-text-muted)]';
  switch (kind) {
    case 'card':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'form':
      return <ClipboardCheck className={cls} aria-hidden="true" />;
    case 'fault':
      return <Wrench className={cls} aria-hidden="true" />;
    case 'contact':
      return <Phone className={cls} aria-hidden="true" />;
    case 'task':
      return <CalendarDays className={cls} aria-hidden="true" />;
    case 'equipment':
      return <Layers className={cls} aria-hidden="true" />;
    case 'guide':
      return <BookMarked className={cls} aria-hidden="true" />;
  }
}

export function AppHeader({
  snapshot,
  isWideScreen,
  navSlot,
  searchQuery,
  searchResults,
  voiceRecording,
  onSearchChange,
  onSearchBlur,
  onClearSearch,
  onClearHistory,
  onSelectResult,
  onToggleTheme,
  onOpenProfile,
  onOpenAlerts,
  onOpenScanner,
  onToggleVoice,
}: AppHeaderProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const isDark = snapshot.theme === 'dark';
  const trimmed = searchQuery.trim();
  const showResults = trimmed.length > 0;
  const showHistory =
    searchFocused &&
    !showResults &&
    snapshot.activeView === 'home' &&
    snapshot.recentQueries.length > 0;

  // On mobile (<769px), the Home header & search bar only show on the Home tab.
  if (!isWideScreen && snapshot.activeView !== 'home') {
    return null;
  }

  return (
    <>
      <header
        className={cn(
          'home-top-bar sticky top-0 z-30 w-full border-b border-[var(--eh-border-strong)] bg-[var(--eh-surface)]/95 backdrop-blur-md',
          'm-0 rounded-none border-x-0 border-t-0 shadow-none',
        )}
        dir="rtl"
      >
        <div
          className={cn(
            'mx-auto flex h-14 w-full items-center justify-between gap-2 px-[var(--gutter)]',
            'md:grid md:max-w-[var(--desktop-max)] md:grid-cols-[1fr_auto_1fr] md:gap-4',
          )}
        >
          {/* Start zone (right in RTL): Brand wordmark */}
          <div className="header-brand-group flex shrink-0 items-center justify-self-start">
            <div className="brand-logo flex h-8 items-center" aria-label="MECHANIX">
              <span className="brand-wordmark" dir="ltr">
                MECHANI<span className="brand-wordmark-x">X</span>
              </span>
            </div>
          </div>

          {/* Center zone (desktop): 5 nav items truly centered */}
          {isWideScreen ? (
            <div className="flex items-center justify-center justify-self-center">{navSlot}</div>
          ) : null}

          {/* End zone (left in RTL): Alerts, Theme, Profile at equal sizing */}
          <div className="header-actions flex shrink-0 items-center gap-1 justify-self-end md:gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              id="btn-alerts"
              onClick={onOpenAlerts}
              aria-label="התראות"
              className="circle-btn relative min-h-11 min-w-11 border-0 bg-transparent shadow-none hover:bg-[var(--eh-surface-hover)] md:size-9 md:min-h-9 md:min-w-9"
            >
              <Bell className="size-[var(--icon-md)]" aria-hidden="true" />
              <span
                className={cn('notif-badge', snapshot.hasAlerts && 'visible')}
                id="alerts-dot"
              />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              id="btn-theme-toggle"
              onClick={onToggleTheme}
              aria-label={isDark ? 'מעבר למצב בהיר' : 'מעבר למצב כהה'}
              aria-pressed={isDark}
              className="circle-btn theme-toggle-btn min-h-11 min-w-11 border-0 bg-transparent shadow-none hover:bg-[var(--eh-surface-hover)] md:size-9 md:min-h-9 md:min-w-9"
            >
              {isDark ? (
                <Sun className="size-[var(--icon-md)]" aria-hidden="true" />
              ) : (
                <Moon className="size-[var(--icon-md)]" aria-hidden="true" />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              id="home-avatar"
              onClick={onOpenProfile}
              title={`טכנאי פעיל: ${snapshot.techName}`}
              aria-label={`הגדרות תצוגה וטכנאי (${snapshot.techName})`}
              className="avatar-btn min-h-11 min-w-11 border-0 bg-[var(--eh-surface-in)] shadow-none hover:bg-[var(--eh-surface-hover)] md:size-9 md:min-h-9 md:min-w-9"
            >
              <User className="size-[var(--icon-md)]" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      {/* Greeting + Date + Slim Global Search strip */}
      <div
        className={cn(
          'mx-auto w-full px-[var(--gutter)] pt-3 pb-1',
          isWideScreen &&
            'flex max-w-[var(--desktop-max)] flex-wrap items-center justify-between gap-3 pt-4 pb-0',
        )}
        dir="rtl"
      >
        {snapshot.activeView === 'home' && (
          <div className="home-greeting-row m-0 mb-2.5 flex min-w-0 items-baseline gap-2 p-0 md:mb-0">
            <h1
              id="home-greeting"
              className="m-0 text-[length:var(--type-18px)] leading-tight font-semibold tracking-tight text-[var(--eh-text)] md:text-[length:var(--type-19px)]"
            >
              שלום, {snapshot.techName}
            </h1>
            <span className="home-greeting-sep text-[var(--eh-text-subtle)]" aria-hidden="true">
              ·
            </span>
            <span
              className="home-date-lbl text-[length:var(--type-13px)] font-normal whitespace-nowrap text-[var(--eh-text-muted)]"
              id="home-date"
            >
              {snapshot.dateStr}
            </span>
          </div>
        )}

        <div
          id="home-search-bar"
          className={cn(
            'search-bar m-0 flex h-11 w-full items-center gap-1.5 rounded-xl border border-[var(--eh-border-strong)] bg-[var(--eh-surface)] ps-3 pe-1 shadow-none transition-colors focus-within:border-[var(--accent-text)] focus-within:ring-2 focus-within:ring-[var(--accent-soft)]',
            'md:h-10 md:max-w-md md:flex-1 md:ps-3 md:pe-1',
            snapshot.activeView !== 'home' && isWideScreen && 'ms-auto',
          )}
        >
          <Search
            className="size-4 shrink-0 text-[var(--eh-text-muted)]"
            aria-hidden="true"
          />
          <Input
            type="text"
            id="global-search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => {
              setSearchFocused(false);
              onSearchBlur(searchQuery);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                onClearSearch();
              } else if (e.key === 'Enter' && searchResults.length > 0) {
                e.preventDefault();
                onSelectResult(searchResults[0]);
              }
            }}
            placeholder="חיפוש..."
            aria-label="חיפוש כללי"
            className="h-auto min-w-0 flex-1 border-0 bg-transparent px-0 py-0 text-base shadow-none focus-visible:ring-0 md:text-sm"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            id="search-clear"
            aria-label="נקה חיפוש"
            onClick={onClearSearch}
            className={cn(
              'search-clear-btn min-h-11 min-w-11 shrink-0 md:size-8 md:min-h-8 md:min-w-8',
              showResults && 'visible',
            )}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
          <div className="search-tools flex shrink-0 items-center gap-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              id="btn-home-scan"
              aria-label="סריקת ברקוד"
              onClick={onOpenScanner}
              className="search-tool-btn min-h-11 min-w-11 md:size-8 md:min-h-8 md:min-w-8"
            >
              <ScanBarcode className="size-[var(--icon-17px)]" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              id="btn-home-mic"
              aria-label="חיפוש קולי"
              onClick={onToggleVoice}
              className={cn(
                'search-tool-btn min-h-11 min-w-11 md:size-8 md:min-h-8 md:min-w-8',
                voiceRecording && 'recording',
              )}
            >
              <Mic className="size-[var(--icon-17px)]" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      {(showResults || showHistory) && (
        <div
          id="search-results-wrap"
          className={cn(
            'mx-auto w-full px-[var(--gutter)] pt-2 pb-3',
            isWideScreen && 'max-w-[var(--desktop-max)]',
          )}
          dir="rtl"
        >
          {showHistory ? (
            <div className="search-history-box" id="search-history-box">
              <div className="search-history-head mb-1.5 flex items-center justify-between px-1">
                <span className="text-[length:var(--type-12_5px)] font-semibold text-[var(--eh-text-muted)]">
                  חיפושים אחרונים
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  id="clear-q-hist"
                  className="text-link-btn h-auto px-2 py-1 text-xs max-md:min-h-11"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onClearHistory();
                  }}
                >
                  ניקוי
                </Button>
              </div>
              <div className="divide-y divide-[var(--eh-border)] overflow-hidden rounded-xl border border-[var(--eh-border-strong)] bg-[var(--eh-surface)] shadow-md">
                {snapshot.recentQueries.map((q, i) => (
                  <button
                    key={`${q}-${i}`}
                    type="button"
                    className="entry-row flex min-h-11 w-full items-center gap-3 rounded-none border-0 bg-transparent px-3.5 py-2.5 text-start shadow-none transition-colors hover:bg-[var(--eh-surface-hover)]"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onSearchChange(q);
                    }}
                  >
                    <span className="entry-icon shrink-0">
                      <Clock className="size-[var(--icon-17px)]" aria-hidden="true" />
                    </span>
                    <span className="entry-text min-w-0 flex-1">
                      <span className="entry-title">{q}</span>
                    </span>
                    <ChevronLeft className="entry-chev size-4 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="empty-state rounded-xl border border-[var(--eh-border)] bg-[var(--eh-surface)] py-6 text-center text-sm text-[var(--eh-text-muted)]">
              לא נמצאו תוצאות עבור &quot;{trimmed}&quot;
            </div>
          ) : (
            <div>
              <h2 className="mb-1.5 px-1 text-[length:var(--type-12_5px)] font-semibold text-[var(--eh-text-muted)]">
                תוצאות חיפוש (<span dir="ltr">{searchResults.length}</span>)
              </h2>
              <div className="divide-y divide-[var(--eh-border)] overflow-hidden rounded-xl border border-[var(--eh-border-strong)] bg-[var(--eh-surface)] shadow-md">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="entry-row flex min-h-11 w-full items-center gap-3 rounded-none border-0 bg-transparent px-3.5 py-2.5 text-start shadow-none transition-colors hover:bg-[var(--eh-surface-hover)]"
                    onClick={() => onSelectResult(item)}
                  >
                    <span className="entry-icon shrink-0">
                      <SearchIcon kind={item.kind} />
                    </span>
                    <span className="entry-text min-w-0 flex-1">
                      <span className="entry-title">{item.title}</span>
                      {item.subtitle && <span className="entry-sub">{item.subtitle}</span>}
                    </span>
                    <ChevronLeft className="entry-chev size-4 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
