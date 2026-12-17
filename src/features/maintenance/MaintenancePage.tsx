import { useMemo, useRef, useState } from 'react';
import uiText from '../../content/ui.he.json';
import schedulesData from '../../data/schedules.json';
import {
  DOMAIN_FILTER_OPTIONS,
  GROUP_TO_TEMPLATE_ID,
  getScheduleGroupDomain,
  getTreatmentKind,
} from '../../domain/domains';
import type { DomainFilterId, ScheduleQuarter } from '../../domain/types';
import { renderBidiText } from '../../shared/renderBidiText';
import { useSlidingPill } from '../../shared/useSlidingPill';
import './MaintenancePage.css';

const QUARTERS = schedulesData as ScheduleQuarter[];
const QUARTER_IDS: ScheduleQuarter['id'][] = ['Q1', 'Q2', 'Q3', 'Q4'];

function getCurrentQuarterId(date: Date): ScheduleQuarter['id'] {
  return QUARTER_IDS[Math.floor(date.getMonth() / 3)] ?? 'Q1';
}

export interface MaintenancePageProps {
  onOpenInspection: (templateId: string) => void;
}

export function MaintenancePage({ onOpenInspection }: MaintenancePageProps) {
  const [selectedQuarterId, setSelectedQuarterId] = useState<ScheduleQuarter['id']>(() =>
    getCurrentQuarterId(new Date()),
  );
  const [selectedDomain, setSelectedDomain] = useState<DomainFilterId>('all');
  const quarterSegRef = useRef<HTMLDivElement | null>(null);

  const activeQuarter =
    QUARTERS.find((q) => q.id === selectedQuarterId) ?? QUARTERS[0];
  const quarterPillStyle = useSlidingPill(quarterSegRef, activeQuarter?.id ?? '');

  const visibleRows = useMemo(() => {
    if (!activeQuarter) return [];
    if (selectedDomain === 'all') return activeQuarter.rows;
    return activeQuarter.rows.filter(
      (row) => getScheduleGroupDomain(row.group) === selectedDomain,
    );
  }, [activeQuarter, selectedDomain]);

  if (!activeQuarter) {
    return null;
  }

  return (
    <div className="maintenance-page">
      <div className="maintenance-header">
        <div>
          <h1 className="maintenance-title">{uiText.maintenance.pageTitle}</h1>
          <p className="maintenance-subtitle">{renderBidiText(uiText.maintenance.pageSubtitle)}</p>
        </div>

        <div className="u-inset-sm maintenance-count-pill">
          <span className="font-mono tabular ltr-val" dir="ltr">
            {visibleRows.length}
          </span>
          <span>{uiText.maintenance.rowsCountLabel}</span>
        </div>
      </div>

      <section className="u-card quarter-bar-card">
        <div className="quarter-bar-row">
          <div
            ref={quarterSegRef}
            className="u-inset-sm seg-control quarter-pills"
            role="tablist"
            aria-label={uiText.maintenance.quarterLabel}
          >
            <span className="seg-pill" aria-hidden="true" style={quarterPillStyle} />
            {QUARTERS.map((q) => {
              const isSelected = q.id === activeQuarter.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-seg-active={isSelected ? 'true' : undefined}
                  className={`quarter-pill seg-tab ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedQuarterId(q.id)}
                >
                  <span className="font-mono tabular ltr-val" dir="ltr">{q.id}</span>
                  <span className="quarter-pill-range">{q.label}</span>
                </button>
              );
            })}
          </div>

          <span className="quarter-range-label">{activeQuarter.label}</span>
        </div>

        <div
          className="u-inset-sm domain-filter-pills"
          role="tablist"
          aria-label={uiText.domains.filterLabel}
        >
          {DOMAIN_FILTER_OPTIONS.map((option) => {
            const isSelected = selectedDomain === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`domain-filter-pill ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedDomain(option.id)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Desktop Table */}
      <section className="u-card maintenance-table-wrap">
        <table className="maintenance-table">
          <thead>
            <tr>
              <th>{uiText.maintenance.groupColumn}</th>
              {activeQuarter.months.map((month) => (
                <th key={month}>{month}</th>
              ))}
              <th>{uiText.maintenance.actionColumn}</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => {
              const templateId = GROUP_TO_TEMPLATE_ID[row.group];
              return (
                <tr key={`${activeQuarter.id}-${row.group}`}>
                  <td className="maintenance-group-cell">{renderBidiText(row.group)}</td>
                  {row.months.map((cell, idx) => {
                    const kind = getTreatmentKind(cell);
                    return (
                      <td
                        key={`${row.group}-m-${idx}`}
                        className={
                          kind === 'none'
                            ? 'maintenance-cell-muted'
                            : 'maintenance-cell-active'
                        }
                      >
                        {kind === 'none' ? (
                          cell
                        ) : (
                          <span className={`pm-badge pm-badge--${kind}`}>
                            {renderBidiText(cell)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td>
                    {templateId ? (
                      <button
                        type="button"
                        className="btn-neu"
                        onClick={() => onOpenInspection(templateId)}
                      >
                        {renderBidiText(uiText.maintenance.openInspection)}
                      </button>
                    ) : (
                      <span className="maintenance-cell-muted">
                        {uiText.maintenance.noTemplate}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Mobile Cards */}
      <section className="maintenance-cards">
        {visibleRows.map((row) => {
          const templateId = GROUP_TO_TEMPLATE_ID[row.group];
          return (
            <article
              key={`mobile-${activeQuarter.id}-${row.group}`}
              className="u-card maintenance-mobile-card"
            >
              <div className="maintenance-mobile-top">
                <h2 className="maintenance-mobile-group">{renderBidiText(row.group)}</h2>
                {templateId && (
                  <button
                    type="button"
                    className="btn-neu"
                    onClick={() => onOpenInspection(templateId)}
                  >
                    {renderBidiText(uiText.maintenance.openInspection)}
                  </button>
                )}
              </div>

              <div className="maintenance-mobile-months">
                {activeQuarter.months.map((month, idx) => {
                  const cell = row.months[idx] ?? '—';
                  const kind = getTreatmentKind(cell);
                  return (
                    <div
                      key={`mobile-${row.group}-${month}`}
                      className="u-inset-sm maintenance-month-well"
                    >
                      <span className="maintenance-month-name">{month}</span>
                      {kind === 'none' ? (
                        <span className="maintenance-month-val maintenance-cell-muted">
                          {cell}
                        </span>
                      ) : (
                        <span className={`pm-badge pm-badge--${kind}`}>
                          {renderBidiText(cell)}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
