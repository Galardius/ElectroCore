import { useMemo, useRef, useState } from 'react';
import uiText from '../../content/ui.he.json';
import schedulesData from '../../data/schedules.json';
import {
  GROUP_TO_TEMPLATE_ID,
  getTreatmentKind,
  type TreatmentKind,
} from '../../domain/domains';
import type { RouteId, ScheduleQuarter } from '../../domain/types';
import { renderBidiText } from '../../shared/renderBidiText';
import { useSlidingPill } from '../../shared/useSlidingPill';

interface CalendarMonthItem {
  group: string;
  cellText: string;
  kind: Exclude<TreatmentKind, 'none'>;
  templateId?: string;
}

interface CalendarMonthColumn {
  monthName: string;
  isCurrentMonth: boolean;
  items: CalendarMonthItem[];
}

export interface QuarterlyCalendarPanelProps {
  onNavigate: (route: RouteId) => void;
  onOpenInspection: (templateId: string) => void;
}

const QUARTERS = schedulesData as ScheduleQuarter[];
const QUARTER_IDS: ScheduleQuarter['id'][] = ['Q1', 'Q2', 'Q3', 'Q4'];

function getCurrentQuarterMeta(date: Date): {
  quarterId: ScheduleQuarter['id'];
  monthInQuarter: number;
} {
  const monthIdx = date.getMonth();
  return {
    quarterId: QUARTER_IDS[Math.floor(monthIdx / 3)] ?? 'Q1',
    monthInQuarter: monthIdx % 3,
  };
}

export function QuarterlyCalendarPanel({
  onNavigate,
  onOpenInspection,
}: QuarterlyCalendarPanelProps) {
  const [currentMeta] = useState(() => getCurrentQuarterMeta(new Date()));
  const [selectedQuarterId, setSelectedQuarterId] = useState<ScheduleQuarter['id']>(
    currentMeta.quarterId,
  );
  const quarterSegRef = useRef<HTMLDivElement | null>(null);

  const activeQuarter =
    QUARTERS.find((q) => q.id === selectedQuarterId) ?? QUARTERS[0];
  const quarterPillStyle = useSlidingPill(quarterSegRef, activeQuarter?.id ?? '');

  const monthColumns = useMemo<CalendarMonthColumn[]>(() => {
    if (!activeQuarter) return [];

    return activeQuarter.months.map((monthName, monthIdx) => {
      const items: CalendarMonthItem[] = [];
      for (const row of activeQuarter.rows) {
        const cell = row.months[monthIdx] ?? '—';
        const kind = getTreatmentKind(cell);
        if (kind === 'none') continue;

        items.push({
          group: row.group,
          cellText: cell,
          kind,
          templateId: GROUP_TO_TEMPLATE_ID[row.group],
        });
      }

      return {
        monthName,
        isCurrentMonth:
          activeQuarter.id === currentMeta.quarterId &&
          monthIdx === currentMeta.monthInQuarter,
        items,
      };
    });
  }, [activeQuarter, currentMeta]);

  if (!activeQuarter) {
    return null;
  }

  const isViewingCurrentQuarter = activeQuarter.id === currentMeta.quarterId;

  return (
    <div className="hud-quarter-zone">
      <div className="hud-quarter-header">
        <div className="hud-quarter-heading-group">
          <div className="hud-quarter-title-row">
            <span className="ec-led-bezel" aria-hidden="true">
              <span
                className={`ec-led-bulb ${
                  isViewingCurrentQuarter ? 'ec-led-bulb--mint' : 'ec-led-bulb--orange'
                }`}
              />
            </span>
            <h1 className="hud-quarter-title">{uiText.home.quarterlyCalendar.title}</h1>
          </div>
          <p className="hud-quarter-sub">
            <span className="font-mono tabular ltr-val" dir="ltr">
              {activeQuarter.id}
            </span>
            <span aria-hidden="true"> • </span>
            <span>{activeQuarter.label}</span>
          </p>
        </div>

        <div
          ref={quarterSegRef}
          className="u-inset-sm seg-control hud-quarter-pills"
          role="tablist"
          aria-label={uiText.home.quarterlyCalendar.quarterSelectLabel}
        >
          <span className="seg-pill" aria-hidden="true" style={quarterPillStyle} />
          {QUARTERS.map((quarter) => {
            const isSelected = quarter.id === activeQuarter.id;
            return (
              <button
                key={quarter.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-seg-active={isSelected ? 'true' : undefined}
                className={`hud-quarter-pill seg-tab ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedQuarterId(quarter.id)}
              >
                <span className="font-mono tabular ltr-val" dir="ltr">
                  {quarter.id}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="hud-quarter-grid">
        {monthColumns.map((col) => (
          <div
            key={`${activeQuarter.id}-${col.monthName}`}
            className={`u-inset-sm hud-month-card ${
              col.isCurrentMonth ? 'is-current-month' : ''
            }`}
          >
            <div className="hud-month-head">
              <div className="hud-month-name-wrap">
                <span className="hud-month-name">{col.monthName}</span>
                {col.isCurrentMonth && (
                  <span className="hud-month-now-tag">
                    {uiText.home.quarterlyCalendar.currentMonthBadge}
                  </span>
                )}
              </div>
              <span className="hud-month-count font-mono tabular ltr-val" dir="ltr">
                {col.items.length}
              </span>
            </div>

            {col.items.length === 0 ? (
              <div className="hud-month-empty">
                {uiText.home.quarterlyCalendar.emptyMonth}
              </div>
            ) : (
              <ul className="hud-month-list">
                {col.items.map((item) => (
                  <li key={`${col.monthName}-${item.group}`}>
                    {item.templateId ? (
                      <button
                        type="button"
                        className="hud-month-item hud-month-item--action"
                        onClick={() => onOpenInspection(item.templateId!)}
                        title={uiText.home.quarterlyCalendar.openFormHint}
                      >
                        <span className="hud-month-item-group">
                          {renderBidiText(item.group)}
                        </span>
                        <span className={`pm-badge pm-badge--${item.kind}`}>
                          {renderBidiText(item.cellText)}
                        </span>
                      </button>
                    ) : (
                      <div className="hud-month-item">
                        <span className="hud-month-item-group">
                          {renderBidiText(item.group)}
                        </span>
                        <span className={`pm-badge pm-badge--${item.kind}`}>
                          {renderBidiText(item.cellText)}
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div className="hud-quarter-footer">
        <button
          type="button"
          className="hud-weekly-link"
          onClick={() => onNavigate('maintenance')}
        >
          <span>{uiText.home.quarterlyCalendar.viewAll}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
