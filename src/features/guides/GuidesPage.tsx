import { useMemo, useState } from 'react';
import uiText from '../../content/ui.he.json';
import troubleshootingData from '../../data/troubleshooting.json';
import type { TroubleshootingEntry } from '../../domain/types';
import { LedIndicator } from '../../shared/ElectroElements';
import { renderBidiText } from '../../shared/renderBidiText';
import './GuidesPage.css';

const ENTRIES = troubleshootingData as TroubleshootingEntry[];
const ALL_DEPT = '__all__';

interface ParsedFix {
  intro: string;
  steps: string[];
}

function parseFixSteps(rawFix: string): ParsedFix {
  const text = rawFix.trim();
  const hasSteps = /(?:^|\s)1\.\s+/.test(text) && /\s2\.\s+/.test(text);
  if (!hasSteps) {
    return { intro: text, steps: [] };
  }

  const firstStepIdx = text.search(/(?:^|\s)1\.\s+/);
  const intro = text.slice(0, firstStepIdx).trim();
  const steps = text
    .slice(firstStepIdx)
    .trim()
    .split(/(?:^|\s)\d+\.\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return { intro, steps };
}

export interface GuidesPageProps {
  initialQuery?: string;
}

export function GuidesPage({ initialQuery = '' }: GuidesPageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedDept, setSelectedDept] = useState<string>(ALL_DEPT);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const departments = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of ENTRIES) {
      if (entry.dept && entry.deptLabel && !map.has(entry.dept)) {
        map.set(entry.dept, entry.deptLabel);
      }
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, []);

  const filteredEntries = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return ENTRIES.filter((entry) => {
      if (selectedDept !== ALL_DEPT && entry.dept !== selectedDept) {
        return false;
      }
      if (!normalized) return true;

      const haystack = [
        entry.code,
        entry.title,
        entry.deptLabel,
        entry.meta,
        entry.fix,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalized);
    });
  }, [query, selectedDept]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="guides-page">
      <div className="guides-header-row">
        <div className="guides-header">
          <h1 className="guides-title">{uiText.guides.pageTitle}</h1>
          <p className="guides-subtitle">{uiText.guides.pageSubtitle}</p>
        </div>

        <div className="u-inset-sm guides-count-pill">
          <span className="font-mono tabular ltr-val" dir="ltr">{filteredEntries.length}</span>
          <span>{uiText.guides.countLabel}</span>
        </div>
      </div>

      <section className="u-card guides-search-card">
        <div>
          <label className="f-label" htmlFor="ec-guides-search">
            {uiText.guides.searchLabel}
          </label>
          <input
            id="ec-guides-search"
            type="search"
            className="f-input u-inset"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={uiText.guides.searchPlaceholder}
          />
        </div>

        <div
          className="u-inset-sm guides-dept-pills"
          role="tablist"
          aria-label={uiText.guides.departmentsLabel}
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedDept === ALL_DEPT}
            className={`guides-dept-pill ${selectedDept === ALL_DEPT ? 'active' : ''}`}
            onClick={() => setSelectedDept(ALL_DEPT)}
          >
            {uiText.guides.allDepartments}
          </button>

          {departments.map((dept) => (
            <button
              key={dept.id}
              type="button"
              role="tab"
              aria-selected={selectedDept === dept.id}
              className={`guides-dept-pill ${selectedDept === dept.id ? 'active' : ''}`}
              onClick={() => setSelectedDept(dept.id)}
            >
              {dept.label}
            </button>
          ))}
        </div>
      </section>

      {filteredEntries.length === 0 ? (
        <section className="u-card guides-empty">
          <h2 className="guides-empty-title">{uiText.guides.emptyTitle}</h2>
          <p className="guides-empty-desc">{uiText.guides.emptyDescription}</p>
        </section>
      ) : (
        <section className="guides-list">
          {filteredEntries.map((entry) => {
            const isExpanded = Boolean(expandedIds[entry.id]);
            const parsed = parseFixSteps(entry.fix);

            return (
              <article key={entry.id} className="u-card guide-card">
                <div className="guide-card-header">
                  <div className="guide-card-summary">
                    <div className="guide-badges">
                      <LedIndicator state={isExpanded ? 'mint' : 'orange'} />
                      {entry.code.trim() && (
                        <span className="u-inset-sm guide-error-code font-mono tabular ltr-val" dir="ltr">
                          {entry.code}
                        </span>
                      )}
                      <span className="u-inset-sm guide-dept-badge">
                        {renderBidiText(entry.deptLabel)}
                      </span>
                    </div>
                    <h2 className="guide-card-title">{renderBidiText(entry.title)}</h2>
                  </div>

                  <button
                    type="button"
                    className="btn-neu"
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpanded(entry.id)}
                  >
                    {isExpanded
                      ? uiText.guides.collapseLabel
                      : uiText.guides.expandLabel}
                  </button>
                </div>

                {isExpanded && (
                  <div className="u-inset guide-details">
                    {entry.meta && (
                      <div className="guide-section">
                        <span className="guide-section-label">
                          {uiText.guides.symptomsLabel}
                        </span>
                        <p className="guide-symptoms-text">{renderBidiText(entry.meta)}</p>
                      </div>
                    )}

                    <div className="guide-section">
                      <span className="guide-section-label">
                        {uiText.guides.stepsLabel}
                      </span>
                      {parsed.intro && (
                        <p className="guide-symptoms-text">{renderBidiText(parsed.intro)}</p>
                      )}
                      {parsed.steps.length > 0 && (
                        <ol className="guide-steps-list">
                          {parsed.steps.map((step, idx) => (
                            <li key={`${entry.id}-step-${idx}`} className="guide-step-item">
                              <span className="guide-step-num font-mono tabular ltr-val" dir="ltr">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span>{renderBidiText(step)}</span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
