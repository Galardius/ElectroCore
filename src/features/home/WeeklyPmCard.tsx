import { useMemo, useState } from 'react';
import uiText from '../../content/ui.he.json';
import schedulesData from '../../data/schedules.json';
import {
  GROUP_TO_TEMPLATE_ID,
  getTreatmentKind,
  type TreatmentKind,
} from '../../domain/domains';
import type { RouteId, ScheduleQuarter } from '../../domain/types';
import { renderBidiText } from '../../shared/renderBidiText';

interface WeeklyPmItem {
  group: string;
  taskText: string;
  kind: Exclude<TreatmentKind, 'none'>;
  kindLabel: string;
  templateId?: string;
}

export interface WeeklyPmCardProps {
  onNavigate: (route: RouteId) => void;
  onOpenInspection: (templateId: string) => void;
}

const QUARTERS = schedulesData as ScheduleQuarter[];
const WEEK_NUMBER_RE = /שבוע\s+\d/;

/** Converts a Date into a 0-based week index across the 48-week schedule year (12 months * 4 weeks). */
function getInitialWeekIndex(date: Date): number {
  const monthIdx = date.getMonth();
  const weekOfMonth = Math.min(4, Math.max(1, Math.ceil(date.getDate() / 7)));
  return monthIdx * 4 + (weekOfMonth - 1);
}

function wrapWeekIndex(index: number): number {
  const totalWeeks = 48;
  return ((index % totalWeeks) + totalWeeks) % totalWeeks;
}

export function WeeklyPmCard({ onNavigate, onOpenInspection }: WeeklyPmCardProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [baseWeekIndex] = useState(() => getInitialWeekIndex(new Date()));
  const activeWeekIndex = wrapWeekIndex(baseWeekIndex + weekOffset);

  const activeQuarterIndex = Math.floor(activeWeekIndex / 12);
  const activeMonthInQuarter = Math.floor((activeWeekIndex % 12) / 4);
  const activeWeekOfMonth = (activeWeekIndex % 4) + 1;

  const activeQuarter = QUARTERS[activeQuarterIndex] ?? QUARTERS[0];
  const activeMonthName = activeQuarter?.months[activeMonthInQuarter] ?? '';

  const weeklyItems = useMemo<WeeklyPmItem[]>(() => {
    if (!activeQuarter) return [];

    const weekToken = `${uiText.home.weeklyPm.weekPrefix} ${activeWeekOfMonth}`;
    const items: WeeklyPmItem[] = [];

    for (const row of activeQuarter.rows) {
      const cell = row.months[activeMonthInQuarter] ?? '—';
      const kind = getTreatmentKind(cell);
      if (kind === 'none') continue;

      const hasExplicitWeek = WEEK_NUMBER_RE.test(cell);
      if (hasExplicitWeek && !cell.includes(weekToken)) {
        continue;
      }

      const kindLabel = uiText.home.weeklyPm.types[kind];
      const cleanedTask = cell
        .replace(new RegExp(`\\s*\\|\\s*${kindLabel}$`), '')
        .trim();

      items.push({
        group: row.group,
        taskText: cleanedTask === kindLabel ? '' : cleanedTask,
        kind,
        kindLabel,
        templateId: GROUP_TO_TEMPLATE_ID[row.group],
      });
    }

    return items;
  }, [activeQuarter, activeMonthInQuarter, activeWeekOfMonth]);

  return (
    <section className="u-card hud-weekly-card">
      <div className="hud-weekly-header">
        <div>
          <div className="hud-weekly-title-row">
            <span className="ec-led-bezel" aria-hidden="true">
              <span
                className={`ec-led-bulb ${
                  weekOffset === 0 ? 'ec-led-bulb--mint' : 'ec-led-bulb--orange'
                }`}
              />
            </span>
            <h1 className="hud-weekly-title">{uiText.home.weeklyPm.title}</h1>
          </div>
          <p className="hud-weekly-sub">{uiText.home.weeklyPm.subtitle}</p>
        </div>

        <div className="hud-week-controls">
          {weekOffset !== 0 && (
            <button
              type="button"
              className="btn-neu hud-week-reset"
              onClick={() => setWeekOffset(0)}
            >
              {uiText.home.weeklyPm.currentWeekBtn}
            </button>
          )}

          <div className="u-inset-sm hud-week-nav">
            <button
              type="button"
              className="hud-week-arrow"
              onClick={() => setWeekOffset((prev) => prev - 1)}
              aria-label={uiText.home.weeklyPm.prevWeek}
              title={uiText.home.weeklyPm.prevWeek}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>

            <span className="hud-week-indicator">
              <span className="font-mono ltr-val">{activeQuarter?.id}</span>
              <span>•</span>
              <span>{activeMonthName}</span>
              <span>•</span>
              <span>
                {uiText.home.weeklyPm.weekPrefix}{' '}
                <span className="font-mono ltr-val">{activeWeekOfMonth}</span>
              </span>
            </span>

            <button
              type="button"
              className="hud-week-arrow"
              onClick={() => setWeekOffset((prev) => prev + 1)}
              aria-label={uiText.home.weeklyPm.nextWeek}
              title={uiText.home.weeklyPm.nextWeek}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {weeklyItems.length === 0 ? (
        <div className="u-inset-sm hud-weekly-empty">
          {uiText.home.weeklyPm.emptyWeek}
        </div>
      ) : (
        <ul className="hud-weekly-list">
          {weeklyItems.map((item) => (
            <li
              key={`${activeQuarter?.id}-${activeMonthName}-${item.group}`}
              className="hud-weekly-row"
            >
              <div className="hud-weekly-row-info">
                <span className="hud-weekly-group">
                  {renderBidiText(item.group)}
                </span>
                <div className="hud-weekly-badges">
                  <span className={`pm-badge pm-badge--${item.kind}`}>
                    {item.kindLabel}
                  </span>
                  {item.taskText && (
                    <span className="hud-weekly-task">
                      {renderBidiText(item.taskText)}
                    </span>
                  )}
                </div>
              </div>

              {item.templateId ? (
                <button
                  type="button"
                  className="btn-neu hud-weekly-action"
                  onClick={() => onOpenInspection(item.templateId!)}
                >
                  {renderBidiText(uiText.home.weeklyPm.openForm)}
                </button>
              ) : (
                <span className="hud-weekly-no-form">
                  {uiText.home.weeklyPm.noForm}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="hud-weekly-footer">
        <button
          type="button"
          className="hud-weekly-link"
          onClick={() => onNavigate('maintenance')}
        >
          <span>{uiText.home.weeklyPm.viewAll}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
      </div>
    </section>
  );
}
