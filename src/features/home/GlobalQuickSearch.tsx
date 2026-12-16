import { useMemo, useState } from 'react';
import uiText from '../../content/ui.he.json';
import checklistsData from '../../data/checklists.json';
import contactsData from '../../data/contacts.json';
import equipmentData from '../../data/equipment.json';
import troubleshootingData from '../../data/troubleshooting.json';
import type {
  ChecklistTemplate,
  ContactEntry,
  EquipmentItem,
  RouteId,
  TroubleshootingEntry,
} from '../../domain/types';
import { renderBidiText } from '../../shared/renderBidiText';

interface QuickSearchResult {
  id: string;
  category: keyof typeof uiText.home.quickSearch.categories;
  title: string;
  subtitle: string;
  onSelect: () => void;
}

export interface GlobalQuickSearchProps {
  onNavigate: (route: RouteId, query?: string) => void;
  onOpenInspection: (templateId: string) => void;
}

const EQUIPMENT = equipmentData as EquipmentItem[];
const CHECKLISTS = checklistsData as ChecklistTemplate[];
const GUIDES = troubleshootingData as TroubleshootingEntry[];
const CONTACTS = (contactsData as ContactEntry[]).filter(
  (entry) => entry.id !== 'on-call-duty',
);
const MAX_QUICK_SEARCH_RESULTS = 10;

export function GlobalQuickSearch({
  onNavigate,
  onOpenInspection,
}: GlobalQuickSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const quickSearchResults = useMemo<QuickSearchResult[]>(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return [];

    const formMatches: QuickSearchResult[] = [];
    for (const form of CHECKLISTS) {
      const haystack = `${form.formCode} ${form.title} ${form.location}`.toLowerCase();
      if (haystack.includes(normalized)) {
        formMatches.push({
          id: `form-${form.id}`,
          category: 'inspection',
          title: form.title,
          subtitle: `${form.formCode} • ${form.location}`,
          onSelect: () => onOpenInspection(form.id),
        });
      }
      if (formMatches.length >= MAX_QUICK_SEARCH_RESULTS) break;
    }

    const deptMatches: QuickSearchResult[] = [];
    const matchedDepts = new Set<string>();
    for (const item of EQUIPMENT) {
      if (
        item.dept.trim() &&
        item.dept.toLowerCase().includes(normalized) &&
        !matchedDepts.has(item.dept)
      ) {
        matchedDepts.add(item.dept);
        deptMatches.push({
          id: `dept-${item.dept}`,
          category: 'department',
          title: item.dept,
          subtitle: item.domain,
          onSelect: () => onNavigate('equipment', item.dept),
        });
      }
      if (deptMatches.length >= MAX_QUICK_SEARCH_RESULTS) break;
    }

    const equipmentMatches: QuickSearchResult[] = [];
    for (const item of EQUIPMENT) {
      const haystack = `${item.name} ${item.group} ${item.vendor} ${item.notes}`.toLowerCase();
      if (haystack.includes(normalized)) {
        equipmentMatches.push({
          id: `eq-${item.id}`,
          category: 'equipment',
          title: item.name,
          subtitle: `${item.dept}${item.vendor ? ` • ${item.vendor}` : ''}`,
          onSelect: () => onNavigate('equipment', item.name),
        });
      }
      if (equipmentMatches.length >= MAX_QUICK_SEARCH_RESULTS) break;
    }

    const guideMatches: QuickSearchResult[] = [];
    for (const guide of GUIDES) {
      const haystack = `${guide.code} ${guide.title} ${guide.deptLabel} ${guide.meta}`.toLowerCase();
      if (haystack.includes(normalized)) {
        const code = guide.code.trim();
        guideMatches.push({
          id: `guide-${guide.id}`,
          category: 'guide',
          title: code ? `${code} — ${guide.title}` : guide.title,
          subtitle: guide.deptLabel,
          onSelect: () => onNavigate('guides', code || guide.title),
        });
      }
      if (guideMatches.length >= MAX_QUICK_SEARCH_RESULTS) break;
    }

    const contactMatches: QuickSearchResult[] = [];
    for (const contact of CONTACTS) {
      const haystack = `${contact.name ?? ''} ${contact.company ?? ''} ${contact.role} ${contact.category ?? ''} ${contact.phone}`.toLowerCase();
      if (haystack.includes(normalized)) {
        const displayName = contact.name ?? contact.company ?? contact.role;
        contactMatches.push({
          id: `contact-${contact.id}`,
          category: 'contact',
          title: displayName,
          subtitle: `${contact.category ? `${contact.category} • ` : ''}${contact.phone}`,
          onSelect: () => onNavigate('contacts', displayName),
        });
      }
      if (contactMatches.length >= MAX_QUICK_SEARCH_RESULTS) break;
    }

    // Round-robin merge across all 5 categories so no single category crowds out the rest.
    const buckets = [formMatches, deptMatches, equipmentMatches, guideMatches, contactMatches];
    const balanced: QuickSearchResult[] = [];
    let cursor = 0;
    while (balanced.length < MAX_QUICK_SEARCH_RESULTS) {
      let addedInPass = false;
      for (const bucket of buckets) {
        if (cursor < bucket.length) {
          balanced.push(bucket[cursor]);
          addedInPass = true;
          if (balanced.length >= MAX_QUICK_SEARCH_RESULTS) break;
        }
      }
      if (!addedInPass) break;
      cursor += 1;
    }

    return balanced;
  }, [searchQuery, onNavigate, onOpenInspection]);

  const hasSearchQuery = searchQuery.trim().length > 0;

  return (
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
  );
}
