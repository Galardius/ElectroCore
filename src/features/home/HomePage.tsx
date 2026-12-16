import { useMemo, useState } from 'react';
import uiText from '../../content/ui.he.json';
import checklistsData from '../../data/checklists.json';
import contactsData from '../../data/contacts.json';
import equipmentData from '../../data/equipment.json';
import schedulesData from '../../data/schedules.json';
import troubleshootingData from '../../data/troubleshooting.json';
import {
  GROUP_TO_TEMPLATE_ID,
  getTreatmentKind,
  type TreatmentKind,
} from '../../domain/domains';
import type {
  ChecklistTemplate,
  ContactEntry,
  EquipmentItem,
  RouteId,
  ScheduleQuarter,
  TroubleshootingEntry,
} from '../../domain/types';
import './HomePage.css';

type ReferenceSystemId = 'autoclave' | 'hotWater' | 'washer';

interface ReferenceSystem {
  id: ReferenceSystemId;
  code: string;
  name: string;
  location: string;
  specTag: string;
  primaryLabel: string;
  primaryVal: string;
  primaryUnit: string;
  secondaryLabel: string;
  secondaryVal: string;
  secondaryUnit: string;
  nominal: string;
  templateId: string;
  guideQuery: string;
}

interface QuickSearchResult {
  id: string;
  category: keyof typeof uiText.home.quickSearch.categories;
  title: string;
  subtitle: string;
  onSelect: () => void;
}

interface WeeklyPmItem {
  group: string;
  taskText: string;
  kind: Exclude<TreatmentKind, 'none'>;
  kindLabel: string;
  templateId?: string;
}

export interface HomePageProps {
  onNavigate: (route: RouteId, query?: string) => void;
  onOpenInspection: (templateId: string) => void;
}

const QUARTERS = schedulesData as ScheduleQuarter[];
const EQUIPMENT = equipmentData as EquipmentItem[];
const CHECKLISTS = checklistsData as ChecklistTemplate[];
const GUIDES = troubleshootingData as TroubleshootingEntry[];
const CONTACTS = (contactsData as ContactEntry[]).filter(
  (entry) => entry.id !== 'on-call-duty',
);

const REFERENCE_SYSTEMS: ReferenceSystem[] = [
  { id: 'autoclave', ...uiText.home.referencePanel.systems.autoclave },
  { id: 'hotWater', ...uiText.home.referencePanel.systems.hotWater },
  { id: 'washer', ...uiText.home.referencePanel.systems.washer },
];

const LTR_TOKEN_RE = /([A-Za-z0-9#][A-Za-z0-9#./:-]*|°C)/g;
const WEEK_NUMBER_RE = /שבוע\s+\d/;

/** Wraps mixed LTR codes, units, and model numbers inside RTL copy with BiDi isolation. */
function renderBidiText(text: string) {
  const parts = text.split(LTR_TOKEN_RE);
  if (parts.length === 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <span key={idx} className="ltr-val">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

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

export function HomePage({ onNavigate, onOpenInspection }: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSystemId, setSelectedSystemId] =
    useState<ReferenceSystemId>('autoclave');
  const [weekOffset, setWeekOffset] = useState(0);

  const baseWeekIndex = useMemo(() => getInitialWeekIndex(new Date()), []);
  const activeWeekIndex = wrapWeekIndex(baseWeekIndex + weekOffset);

  const activeQuarterIndex = Math.floor(activeWeekIndex / 12);
  const activeMonthInQuarter = Math.floor((activeWeekIndex % 12) / 4);
  const activeWeekOfMonth = (activeWeekIndex % 4) + 1;

  const activeQuarter = QUARTERS[activeQuarterIndex] ?? QUARTERS[0];
  const activeMonthName =
    activeQuarter?.months[activeMonthInQuarter] ?? '';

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

      items.push({
        group: row.group,
        taskText: cell,
        kind,
        kindLabel: uiText.home.weeklyPm.types[kind],
        templateId: GROUP_TO_TEMPLATE_ID[row.group],
      });
    }

    return items;
  }, [activeQuarter, activeMonthInQuarter, activeWeekOfMonth]);

  const quickSearchResults = useMemo<QuickSearchResult[]>(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return [];

    const results: QuickSearchResult[] = [];

    for (const form of CHECKLISTS) {
      const haystack = `${form.formCode} ${form.title} ${form.location}`.toLowerCase();
      if (haystack.includes(normalized)) {
        results.push({
          id: `form-${form.id}`,
          category: 'inspection',
          title: form.title,
          subtitle: `${form.formCode} • ${form.location}`,
          onSelect: () => onOpenInspection(form.id),
        });
      }
    }

    const matchedDepts = new Set<string>();
    for (const item of EQUIPMENT) {
      if (
        item.dept.trim() &&
        item.dept.toLowerCase().includes(normalized) &&
        !matchedDepts.has(item.dept)
      ) {
        matchedDepts.add(item.dept);
        results.push({
          id: `dept-${item.dept}`,
          category: 'department',
          title: item.dept,
          subtitle: item.domain,
          onSelect: () => onNavigate('equipment', item.dept),
        });
      }
      if (results.length >= 12) break;
    }

    for (const item of EQUIPMENT) {
      const haystack = `${item.name} ${item.group} ${item.vendor} ${item.notes}`.toLowerCase();
      if (haystack.includes(normalized)) {
        results.push({
          id: `eq-${item.id}`,
          category: 'equipment',
          title: item.name,
          subtitle: `${item.dept}${item.vendor ? ` • ${item.vendor}` : ''}`,
          onSelect: () => onNavigate('equipment', item.name),
        });
      }
      if (results.length >= 14) break;
    }

    for (const guide of GUIDES) {
      const haystack = `${guide.code} ${guide.title} ${guide.deptLabel} ${guide.meta}`.toLowerCase();
      if (haystack.includes(normalized)) {
        results.push({
          id: `guide-${guide.id}`,
          category: 'guide',
          title: `${guide.code} — ${guide.title}`,
          subtitle: guide.deptLabel,
          onSelect: () => onNavigate('guides', guide.code),
        });
      }
      if (results.length >= 18) break;
    }

    for (const contact of CONTACTS) {
      const haystack = `${contact.name ?? ''} ${contact.company ?? ''} ${contact.role} ${contact.category ?? ''} ${contact.phone}`.toLowerCase();
      if (haystack.includes(normalized)) {
        const displayName = contact.name ?? contact.company ?? contact.role;
        results.push({
          id: `contact-${contact.id}`,
          category: 'contact',
          title: displayName,
          subtitle: `${contact.category ? `${contact.category} • ` : ''}${contact.phone}`,
          onSelect: () => onNavigate('contacts', displayName),
        });
      }
      if (results.length >= 22) break;
    }

    return results.slice(0, 10);
  }, [searchQuery, onNavigate, onOpenInspection]);

  const activeSystem =
    REFERENCE_SYSTEMS.find((sys) => sys.id === selectedSystemId) ??
    REFERENCE_SYSTEMS[0];

  const hasSearchQuery = searchQuery.trim().length > 0;

  return (
    <div className="home-hud">
      {/* Right Column (60% in RTL): Quick Search, Active Weekly PM, 5 Modules */}
      <div className="hud-primary-col">
        {/* Global Quick-Search */}
        <section className="u-card hud-search-card">
          <label className="f-label" htmlFor="ec-hud-quick-search">
            {uiText.home.quickSearch.label}
          </label>
          <div className="hud-search-input-wrap">
            <input
              id="ec-hud-quick-search"
              type="search"
              className="f-input u-inset hud-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={uiText.home.quickSearch.placeholder}
            />
            {hasSearchQuery && (
              <button
                type="button"
                className="btn-neu hud-search-clear"
                onClick={() => setSearchQuery('')}
              >
                {uiText.home.quickSearch.clearLabel}
              </button>
            )}
          </div>

          {hasSearchQuery && (
            <div className="u-inset-sm hud-search-results" role="region" aria-live="polite">
              {quickSearchResults.length === 0 ? (
                <div className="hud-search-empty">
                  <div className="hud-search-empty-title">
                    {uiText.home.quickSearch.emptyTitle}
                  </div>
                  <div className="hud-search-empty-hint">
                    {uiText.home.quickSearch.emptyHint}
                  </div>
                </div>
              ) : (
                <ul className="hud-search-list">
                  {quickSearchResults.map((res) => (
                    <li key={res.id}>
                      <button
                        type="button"
                        className="hud-search-item"
                        onClick={res.onSelect}
                      >
                        <div className="hud-search-item-main">
                          <span className="hud-search-cat-pill">
                            {uiText.home.quickSearch.categories[res.category]}
                          </span>
                          <span className="hud-search-item-title">
                            {renderBidiText(res.title)}
                          </span>
                        </div>
                        <span className="hud-search-item-sub">
                          {renderBidiText(res.subtitle)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        {/* Active Weekly Preventive Maintenance Card */}
        <section className="u-card hud-weekly-card">
          <div className="hud-weekly-header">
            <div>
              <h1 className="hud-weekly-title">{uiText.home.weeklyPm.title}</h1>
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
                      <span className="hud-weekly-task">
                        {renderBidiText(item.taskText)}
                      </span>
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

        {/* 5 Module Quick-Access Grid */}
        <section className="hud-modules-section">
          <h2 className="hud-section-heading">{uiText.home.modulesTitle}</h2>
          <div className="hud-modules-grid">
            {uiText.home.modules.map((mod) => (
              <article key={mod.id} className="u-card hud-module-card">
                <div className="hud-module-body">
                  <h3 className="hud-module-title">{renderBidiText(mod.title)}</h3>
                  <p className="hud-module-desc">{renderBidiText(mod.description)}</p>
                </div>
                <div className="hud-module-footer">
                  <button
                    type="button"
                    className="btn-neu"
                    onClick={() => onNavigate(mod.route as RouteId)}
                  >
                    {mod.actionLabel}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Left Column (40% in RTL): Nominal Reference Values Panel */}
      <aside className="hud-secondary-col">
        <section className="u-card ref-panel">
          <div className="ref-panel-header">
            <div>
              <h2 className="ref-panel-title">
                {uiText.home.referencePanel.title}
              </h2>
              <p className="ref-panel-sub">
                {uiText.home.referencePanel.subtitle}
              </p>
            </div>
            <span className="u-inset-sm ref-panel-badge">
              {uiText.home.referencePanel.badge}
            </span>
          </div>

          <div
            className="ref-system-tabs"
            role="tablist"
            aria-label={uiText.home.referencePanel.title}
          >
            {REFERENCE_SYSTEMS.map((sys) => {
              const isSelected = sys.id === activeSystem.id;
              return (
                <button
                  key={sys.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`ref-system-tab ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedSystemId(sys.id)}
                >
                  <span className="ref-system-code font-mono ltr-val">
                    {sys.code}
                  </span>
                  <span className="ref-system-name">
                    {renderBidiText(sys.name)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="u-inset ref-readout" role="tabpanel">
            <div className="ref-readout-meta">
              <span className="ref-location">
                {renderBidiText(activeSystem.name)} • {activeSystem.location}
              </span>
              <span className="ref-spec-tag">{activeSystem.specTag}</span>
            </div>

            <div className="ref-values">
              <div className="ref-gauge">
                <span className="ref-gauge-label">
                  {activeSystem.primaryLabel}
                </span>
                <div className="ref-gauge-reading font-mono tabular">
                  <span className="ltr-val">{activeSystem.primaryVal}</span>
                  <span className="ref-gauge-unit ltr-val">
                    {activeSystem.primaryUnit}
                  </span>
                </div>
              </div>

              <div className="ref-gauge">
                <span className="ref-gauge-label">
                  {activeSystem.secondaryLabel}
                </span>
                <div className="ref-gauge-reading font-mono tabular">
                  <span className="ltr-val">{activeSystem.secondaryVal}</span>
                  <span className="ref-gauge-unit ltr-val">
                    {activeSystem.secondaryUnit}
                  </span>
                </div>
              </div>
            </div>

            <div className="ref-nominal">
              <span>{uiText.home.referencePanel.nominalLabel}</span>
              <span className="font-mono tabular ltr-val">
                {activeSystem.nominal}
              </span>
            </div>
          </div>

          <div className="ref-panel-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onOpenInspection(activeSystem.templateId)}
            >
              {uiText.home.referencePanel.openInspectionBtn}
            </button>
            <button
              type="button"
              className="btn-neu"
              onClick={() => onNavigate('guides', activeSystem.guideQuery)}
            >
              {uiText.home.referencePanel.openGuideBtn}
            </button>
          </div>
        </section>
      </aside>
    </div>
  );
}
