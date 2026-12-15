import { useState } from 'react';
import uiText from '../../content/ui.he.json';
import schedulesData from '../../data/schedules.json';
import type { ScheduleQuarter } from '../../domain/types';
import './MaintenancePage.css';

const QUARTERS = schedulesData as ScheduleQuarter[];

const GROUP_TO_TEMPLATE_ID: Record<string, string> = {
  'אוטוקלבים': 'autoclave-11',
  'משאבות מים': 'hotwater-p1-p2',
  MIELE: 'washer-pg85',
};

export interface MaintenancePageProps {
  onOpenInspection: (templateId: string) => void;
}

export function MaintenancePage({ onOpenInspection }: MaintenancePageProps) {
  const [selectedQuarterId, setSelectedQuarterId] = useState<ScheduleQuarter['id']>('Q1');

  const activeQuarter =
    QUARTERS.find((q) => q.id === selectedQuarterId) ?? QUARTERS[0];

  if (!activeQuarter) {
    return null;
  }

  return (
    <div className="maintenance-page">
      <div className="maintenance-header">
        <div>
          <h1 className="maintenance-title">{uiText.maintenance.pageTitle}</h1>
          <p className="maintenance-subtitle">{uiText.maintenance.pageSubtitle}</p>
        </div>

        <div className="u-inset-sm maintenance-count-pill">
          <span className="font-mono tabular ltr-val">
            {activeQuarter.rows.length}
          </span>
          <span>{uiText.maintenance.rowsCountLabel}</span>
        </div>
      </div>

      <section className="u-card quarter-bar-card">
        <div
          className="u-inset-sm quarter-pills"
          role="tablist"
          aria-label={uiText.maintenance.quarterLabel}
        >
          {QUARTERS.map((q) => {
            const isSelected = q.id === activeQuarter.id;
            return (
              <button
                key={q.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`quarter-pill ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedQuarterId(q.id)}
              >
                <span className="font-mono ltr-val">{q.id}</span>
                <span>{q.label}</span>
              </button>
            );
          })}
        </div>

        <span className="quarter-range-label">{activeQuarter.label}</span>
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
            {activeQuarter.rows.map((row) => {
              const templateId = GROUP_TO_TEMPLATE_ID[row.group];
              return (
                <tr key={`${activeQuarter.id}-${row.group}`}>
                  <td className="maintenance-group-cell">{row.group}</td>
                  {row.months.map((cell, idx) => {
                    const isEmpty = cell === '—';
                    return (
                      <td
                        key={`${row.group}-m-${idx}`}
                        className={
                          isEmpty ? 'maintenance-cell-muted' : 'maintenance-cell-active'
                        }
                      >
                        {cell}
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
                        {uiText.maintenance.openInspection}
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
        {activeQuarter.rows.map((row) => {
          const templateId = GROUP_TO_TEMPLATE_ID[row.group];
          return (
            <article
              key={`mobile-${activeQuarter.id}-${row.group}`}
              className="u-card maintenance-mobile-card"
            >
              <div className="maintenance-mobile-top">
                <h2 className="maintenance-mobile-group">{row.group}</h2>
                {templateId && (
                  <button
                    type="button"
                    className="btn-neu"
                    onClick={() => onOpenInspection(templateId)}
                  >
                    {uiText.maintenance.openInspection}
                  </button>
                )}
              </div>

              <div className="maintenance-mobile-months">
                {activeQuarter.months.map((month, idx) => (
                  <div
                    key={`mobile-${row.group}-${month}`}
                    className="u-inset-sm maintenance-month-well"
                  >
                    <span className="maintenance-month-name">{month}</span>
                    <span className="maintenance-month-val">{row.months[idx]}</span>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
