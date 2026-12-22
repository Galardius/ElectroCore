import {
  ArrowLeft,
  BookMarked,
  BookOpenText,
  ChevronLeft,
  CirclePlay,
  ClipboardCheck,
  ClipboardPen,
  Cpu,
  FileClock,
  ScanBarcode,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { HomeSnapshot, MobileControllerApi } from '../types/homeBridge';

export interface HomeViewProps {
  snapshot: HomeSnapshot;
  hidden: boolean;
  api: MobileControllerApi | null;
}

export function HomeView({ snapshot, hidden, api }: HomeViewProps) {
  if (hidden) return null;

  const quickItems = [
    {
      cls: 'qa-3',
      Icon: BookOpenText,
      label: 'ספר תקלות',
      sub: `${snapshot.faultCount} פתרונות`,
      onClick: () => api?.openFaultListSheet(),
    },
    {
      cls: 'qa-4',
      Icon: BookMarked,
      label: 'מדריכים',
      sub: `${snapshot.guideCount} מדריכי עבודה`,
      onClick: () => api?.openGuidesSheet(),
    },
    {
      cls: 'qa-1',
      Icon: ScanBarcode,
      label: 'סריקת ציוד',
      sub: 'ברקוד או חיפוש',
      onClick: () => api?.openBarcodeScanner(),
    },
    {
      cls: 'qa-2',
      Icon: ClipboardPen,
      label: 'ביקורת חדשה',
      sub: `${snapshot.formCount} טפסי ביקורת`,
      onClick: () => api?.openNewInspection(),
    },
  ];

  const selectedWeekRow = snapshot.weekRows.find((r) => r.week === snapshot.selectedWeek);

  return (
    <div id="home-main-content" className="flex flex-col gap-5 pb-2" dir="rtl">
      {/* 1. Active Drafts Strip */}
      {snapshot.drafts.length > 0 && (
        <div className="divide-y divide-[var(--eh-border)] overflow-hidden rounded-xl border border-[var(--accent-text)]/25 bg-[var(--eh-surface)]">
          {snapshot.drafts.map((d) => (
            <button
              key={d.id}
              type="button"
              className="flex min-h-12 w-full items-center gap-3 border-s-2 border-s-[var(--accent-text)] bg-transparent px-3.5 py-2.5 text-start transition-colors hover:bg-[var(--eh-surface-hover)] max-md:min-h-11"
              onClick={() => api?.openInspectionForm(d.id)}
            >
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)]">
                <CirclePlay className="size-[var(--icon-17px)]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-[var(--eh-text)]">
                  {d.title}
                </span>
                <span className="block text-xs text-[var(--eh-text-muted)]">
                  המשך טיוטה ·{' '}
                  <span dir="ltr" className="tabular-nums">
                    {d.checkedCount}/{d.totalCount}
                  </span>
                </span>
              </span>
              <ChevronLeft
                className="size-4 shrink-0 text-[var(--eh-text-muted)]"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      )}

      {/* 2. Hero Card + 2x2 Quick Actions */}
      <div className="home-overview grid grid-cols-1 gap-3 lg:grid-cols-2 lg:items-stretch">
        <button
          type="button"
          className="group relative flex h-full w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[var(--eh-border-strong)] bg-[var(--eh-surface)] p-5 text-start transition-colors hover:bg-[var(--eh-surface-hover)] active:scale-[var(--press-scale)]"
          onClick={() => api?.jumpToCurrentMonthSchedule()}
        >
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[var(--accent-text)]">
              <span className="size-1.5 rounded-full bg-[var(--accent-text)]" aria-hidden="true" />
              {snapshot.monthName}{' '}
              <span dir="ltr" className="tabular-nums">
                {snapshot.year}
              </span>
            </span>
            <strong className="text-[length:var(--type-20px)] leading-tight font-bold tracking-tight text-[var(--eh-text)] md:text-[length:var(--type-22px)]">
              ביקורות החודש
            </strong>
            <span className="text-[length:var(--type-13px)] text-[var(--eh-text-muted)]">
              <span dir="ltr" className="font-medium tabular-nums text-[var(--eh-text)]">
                {snapshot.doneCount}
              </span>{' '}
              מתוך{' '}
              <span dir="ltr" className="font-medium tabular-nums text-[var(--eh-text)]">
                {snapshot.dueCount}
              </span>{' '}
              טפסים נחתמו במכשיר
            </span>
            <span
              className="mt-1 block h-1.5 w-full max-w-[var(--measure-220px)] overflow-hidden rounded-full bg-[var(--eh-surface-in)]"
              aria-hidden="true"
            >
              <span
                className="block h-full rounded-full bg-[var(--accent-text)] transition-all duration-[var(--time-300ms)]"
                style={{ width: `${snapshot.progressPct}%` }}
              />
            </span>
            <span className="mt-1 inline-flex items-center gap-1.5 text-[length:var(--type-13px)] font-semibold text-[var(--accent-text)] transition-transform group-hover:-translate-x-0.5">
              ללוח הטיפולים <ArrowLeft className="size-4" aria-hidden="true" />
            </span>
          </div>

          <svg
            viewBox="0 0 160 145"
            fill="none"
            aria-hidden="true"
            className="w-24 shrink-0 sm:w-28 md:w-32"
          >
            <defs>
              <pattern id="ec-grid" width="16" height="16" patternUnits="userSpaceOnUse">
                <path d="M16 0H0V16" stroke="currentColor" strokeOpacity="var(--art-alpha-0_08)" />
              </pattern>
              <radialGradient id="ec-mask-grad" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="var(--white)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--white)" stopOpacity="0" />
              </radialGradient>
              <mask id="ec-grid-mask">
                <rect width="160" height="145" fill="url(#ec-mask-grad)" />
              </mask>
              <linearGradient id="ec-led" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="var(--accent-cyan)" />
                <stop offset="1" stopColor="var(--accent-blue)" />
              </linearGradient>
              <linearGradient id="ec-plate" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="currentColor" stopOpacity="var(--art-alpha-0_12)" />
                <stop offset="1" stopColor="currentColor" stopOpacity="var(--art-alpha-0_03)" />
              </linearGradient>
            </defs>
            <rect width="160" height="145" fill="url(#ec-grid)" mask="url(#ec-grid-mask)" />
            <circle
              cx="80"
              cy="72"
              r="58"
              stroke="url(#ec-led)"
              strokeOpacity="var(--art-alpha-0_28)"
              strokeWidth="var(--art-stroke-0_9)"
              strokeDasharray="3 6"
            />
            <path
              d="M18 44h24l8-8h18M14 96h30l10 10h24"
              stroke="url(#ec-led)"
              strokeOpacity="var(--art-alpha-0_42)"
              strokeWidth="var(--art-stroke-1)"
            />
            <circle cx="18" cy="44" r="2" fill="var(--accent)" opacity="var(--art-alpha-0_8)" />
            <circle cx="14" cy="96" r="2" fill="var(--accent-blue)" opacity="var(--art-alpha-0_8)" />
            <g transform="rotate(-8 78 73)">
              <rect
                x="38"
                y="22"
                width="76"
                height="96"
                rx="10"
                fill="url(#ec-plate)"
                stroke="url(#ec-led)"
                strokeOpacity="var(--art-alpha-0_6)"
                strokeWidth="var(--art-stroke-1)"
              />
              <rect
                x="47"
                y="34"
                width="58"
                height="72"
                rx="6"
                fill="none"
                stroke="currentColor"
                strokeOpacity="var(--art-alpha-0_18)"
                strokeWidth="var(--art-stroke-1)"
              />
              <rect
                x="57"
                y="15"
                width="38"
                height="14"
                rx="4"
                fill="currentColor"
                fillOpacity=".09"
                stroke="var(--accent)"
                strokeOpacity="var(--art-alpha-0_68)"
                strokeWidth="var(--art-stroke-1)"
              />
              <path
                d="M55 51l3 3 6-7M55 71l3 3 6-7M55 91l3 3 6-7"
                stroke="var(--accent)"
                strokeWidth="var(--art-stroke-2)"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M71 51h24M71 71h24M71 91h24"
                stroke="currentColor"
                strokeOpacity="var(--art-alpha-0_34)"
                strokeWidth="var(--art-stroke-2)"
                strokeLinecap="round"
              />
            </g>
            <circle
              cx="114"
              cy="100"
              r="19"
              fill="var(--eh-surface-elevated)"
              stroke="url(#ec-led)"
              strokeWidth="var(--art-stroke-1_25)"
            />
            <path
              d="M105 100l6 6 12-12"
              stroke="var(--accent)"
              strokeWidth="var(--art-stroke-2_4)"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="home-shortcuts flex flex-col">
          <h2 className="mb-2 px-0.5 text-[length:var(--type-12_5px)] font-semibold tracking-wide text-[var(--eh-text-muted)] lg:sr-only">
            פעולות מהירות
          </h2>
          <div className="quick-grid grid h-full grid-cols-2 gap-2.5">
            {quickItems.map(({ cls, Icon, label, sub, onClick }) => (
              <button
                key={cls}
                type="button"
                className={cn(
                  'quick-btn flex h-full min-h-[var(--measure-76px)] flex-col items-start justify-center gap-2 rounded-2xl border border-[var(--eh-border)] bg-[var(--eh-surface)] p-3.5 text-start shadow-none transition-colors hover:border-[var(--eh-border-strong)] hover:bg-[var(--eh-surface-hover)] active:scale-[0.99] max-md:min-h-[var(--measure-76px)]',
                  cls,
                )}
                onClick={onClick}
              >
                <span className="quick-icon inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--eh-surface-in)] text-[var(--accent-text)]">
                  <Icon className="size-[var(--icon-md)]" aria-hidden="true" />
                </span>
                <span className="quick-text min-w-0">
                  <span className="quick-label block text-[length:var(--type-14px)] leading-snug font-semibold text-[var(--eh-text)]">
                    {label}
                  </span>
                  <span className="quick-sub block text-[length:var(--type-12px)] leading-snug text-[var(--eh-text-muted)]">
                    {sub}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Symmetrical 4-Week Overview Strip + Flat Task List */}
      <section className="home-schedule flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="m-0 text-[length:var(--type-13px)] font-semibold text-[var(--eh-text-muted)]">
            {snapshot.monthOverviewLabel} · {snapshot.monthName}
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-auto gap-1 px-2 py-1 text-[length:var(--type-12_5px)] font-medium text-[var(--accent-text)] hover:bg-[var(--accent-soft)] max-md:min-h-11"
            onClick={() => api?.jumpToCurrentMonthSchedule()}
          >
            ללוח המלא <ArrowLeft className="size-3.5" aria-hidden="true" />
          </Button>
        </div>

        <div id="home-weeks" className="grid grid-cols-4 gap-2">
          {snapshot.weekRows.map((row) => {
            const isSelected = row.week === snapshot.selectedWeek;
            return (
              <button
                key={row.week}
                type="button"
                aria-controls="home-week-detail"
                aria-pressed={isSelected}
                onClick={() => api?.selectHomeWeek(row.week)}
                className={cn(
                  'flex min-h-[var(--measure-60px)] flex-col items-center justify-center gap-0.5 rounded-xl border px-1.5 py-2 text-center transition-colors max-md:min-h-[var(--measure-60px)]',
                  isSelected
                    ? 'border-[var(--accent-text)] bg-[var(--accent-soft)] text-[var(--eh-text)]'
                    : 'border-[var(--eh-border)] bg-[var(--eh-surface)] text-[var(--eh-text-muted)] hover:border-[var(--eh-border-strong)] hover:bg-[var(--eh-surface-hover)]',
                )}
              >
                <span className="text-[length:var(--type-12_5px)] leading-tight font-semibold whitespace-nowrap text-[var(--eh-text)]">
                  שבוע{' '}
                  <span dir="ltr" className="tabular-nums">
                    {row.week}
                  </span>
                </span>
                <span className="text-[length:var(--type-11px)] leading-tight whitespace-nowrap text-[var(--eh-text-muted)]">
                  {row.chips.length ? (
                    <>
                      <span dir="ltr" className="tabular-nums">
                        {row.chips.length}
                      </span>{' '}
                      טיפולים
                    </>
                  ) : (
                    'פנוי'
                  )}
                </span>
                {row.isCurrent && (
                  <span
                    className="mt-0.5 h-1 w-4 rounded-full bg-[var(--accent-text)]"
                    aria-label="השבוע הנוכחי"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Lower Split Grid: Selected Week Tasks | Recent / Direct Access */}
        <div className="home-lower-grid mt-1 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section id="home-week-detail" className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h2 className="m-0 flex items-center gap-2 text-[length:var(--type-13px)] font-semibold text-[var(--eh-text-muted)]">
                <span>
                  טיפולי שבוע{' '}
                  <span dir="ltr" className="tabular-nums">
                    {snapshot.selectedWeek}
                  </span>{' '}
                  · {snapshot.monthName}
                </span>
                {selectedWeekRow?.isCurrent && (
                  <Badge
                    variant="outline"
                    className="border-[var(--accent-text)]/30 bg-[var(--accent-soft)] px-1.5 py-0 text-[length:var(--type-10_5px)] font-semibold text-[var(--accent-text)]"
                  >
                    השבוע
                  </Badge>
                )}
              </h2>
            </div>

            <div className="divide-y divide-[var(--eh-border)] overflow-hidden rounded-xl border border-[var(--eh-border)] bg-[var(--eh-surface)]">
              {snapshot.selectedWeekTasks.length ? (
                snapshot.selectedWeekTasks.map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    className="flex min-h-12 w-full items-center gap-3 bg-transparent px-3.5 py-2.5 text-start transition-colors hover:bg-[var(--eh-surface-hover)] max-md:min-h-11"
                    onClick={() => api?.openTaskSheet(it.id)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[length:var(--type-14px)] font-semibold text-[var(--eh-text)]">
                          {it.groupLabel}
                        </span>
                        <Badge
                          variant="outline"
                          className={cn(
                            'home-task-badge shrink-0 px-1.5 py-0 text-[length:var(--type-10_5px)] font-medium',
                            `chip-${it.freq}`,
                          )}
                        >
                          {it.freqLabel}
                        </Badge>
                      </span>
                      <span className="block truncate text-[length:var(--type-12_5px)] text-[var(--eh-text-muted)]">
                        {it.title}
                        {it.assignee ? ` · ${it.assignee}` : ''}
                      </span>
                    </span>
                    <ChevronLeft
                      className="size-4 shrink-0 text-[var(--eh-text-muted)]"
                      aria-hidden="true"
                    />
                  </button>
                ))
              ) : (
                <div className="px-4 py-6 text-center text-[length:var(--type-13px)] text-[var(--eh-text-muted)]">
                  אין טיפולים מתוכננים לשבוע זה
                </div>
              )}
            </div>
          </section>

          <section className="home-recent-col flex flex-col gap-2">
            <h2 className="m-0 px-0.5 text-[length:var(--type-13px)] font-semibold text-[var(--eh-text-muted)]">
              {snapshot.recentItems.length ? 'נפתחו לאחרונה' : 'גישה ישירה'}
            </h2>
            <div className="divide-y divide-[var(--eh-border)] overflow-hidden rounded-xl border border-[var(--eh-border)] bg-[var(--eh-surface)]">
              {snapshot.recentItems.length ? (
                snapshot.recentItems.map((item) => (
                  <button
                    key={`${item.kind}-${item.id}`}
                    type="button"
                    className="flex min-h-12 w-full items-center gap-3 bg-transparent px-3.5 py-2.5 text-start transition-colors hover:bg-[var(--eh-surface-hover)] max-md:min-h-11"
                    onClick={() =>
                      item.kind === 'card'
                        ? api?.openEquipmentCardByBarcode(item.id)
                        : api?.openInspectionForm(item.id)
                    }
                  >
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--eh-surface-in)] text-[var(--eh-text-muted)]">
                      {item.kind === 'card' ? (
                        <Cpu className="size-[var(--icon-17px)]" aria-hidden="true" />
                      ) : (
                        <ClipboardCheck className="size-[var(--icon-17px)]" aria-hidden="true" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[length:var(--type-14px)] font-semibold text-[var(--eh-text)]">
                        {item.title}
                      </span>
                      <span className="block truncate text-[length:var(--type-12_5px)] text-[var(--eh-text-muted)]">
                        {item.subtitle}
                      </span>
                    </span>
                    <ChevronLeft
                      className="size-4 shrink-0 text-[var(--eh-text-muted)]"
                      aria-hidden="true"
                    />
                  </button>
                ))
              ) : (
                <>
                  <button
                    type="button"
                    className="flex min-h-12 w-full items-center gap-3 bg-transparent px-3.5 py-2.5 text-start transition-colors hover:bg-[var(--eh-surface-hover)] max-md:min-h-11"
                    onClick={() => api?.openEquipmentCardByBarcode('17120550')}
                  >
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--eh-surface-in)] text-[var(--eh-text-muted)]">
                      <Cpu className="size-[var(--icon-17px)]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[length:var(--type-14px)] font-semibold text-[var(--eh-text)]">
                        אוטוקלב Tuttnauer מס׳{' '}
                        <span dir="ltr" className="tabular-nums">
                          11
                        </span>
                      </span>
                      <span className="block truncate text-[length:var(--type-12_5px)] text-[var(--eh-text-muted)]">
                        אספקה סטרילית · סידורי{' '}
                        <span dir="ltr" className="font-mono tabular-nums">
                          17120550
                        </span>
                      </span>
                    </span>
                    <ChevronLeft
                      className="size-4 shrink-0 text-[var(--eh-text-muted)]"
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    className="flex min-h-12 w-full items-center gap-3 bg-transparent px-3.5 py-2.5 text-start transition-colors hover:bg-[var(--eh-surface-hover)] max-md:min-h-11"
                    onClick={() => api?.openRecordsSheet()}
                  >
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--eh-surface-in)] text-[var(--eh-text-muted)]">
                      <FileClock className="size-[var(--icon-17px)]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[length:var(--type-14px)] font-semibold text-[var(--eh-text)]">
                        טפסים חתומים
                      </span>
                      <span className="block truncate text-[length:var(--type-12_5px)] text-[var(--eh-text-muted)]">
                        היסטוריה שמורה במכשיר זה
                      </span>
                    </span>
                    <ChevronLeft
                      className="size-4 shrink-0 text-[var(--eh-text-muted)]"
                      aria-hidden="true"
                    />
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
