import { useMemo, useRef, useState } from 'react';
import uiText from '../../content/ui.he.json';
import equipmentData from '../../data/equipment.json';
import {
  DOMAIN_FILTER_OPTIONS,
  getEquipmentDomainFilter,
} from '../../domain/domains';
import type { DomainFilterId, EquipmentItem } from '../../domain/types';
import { HardwareEmblem } from '../../shared/ElectroElements';
import { resolveHardwareKind } from '../../shared/hardwareKind';
import { renderBidiText } from '../../shared/renderBidiText';
import { useSlidingPill } from '../../shared/useSlidingPill';
import './EquipmentPage.css';

const ITEMS = equipmentData as EquipmentItem[];

type CatalogViewMode = 'byType' | 'byDept' | 'all';

interface EquipmentGroupSummary {
  name: string;
  count: number;
  totalQty: number;
}

export interface EquipmentPageProps {
  initialQuery?: string;
}

export function EquipmentPage({ initialQuery = '' }: EquipmentPageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [viewMode, setViewMode] = useState<CatalogViewMode>(
    initialQuery.trim() ? 'all' : 'byType',
  );
  const [drillValue, setDrillValue] = useState<string | null>(null);
  const [selectedDomainFilter, setSelectedDomainFilter] =
    useState<DomainFilterId>('all');
  const viewSwitcherRef = useRef<HTMLDivElement | null>(null);
  const viewPillStyle = useSlidingPill(viewSwitcherRef, viewMode);

  const searchFilteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return ITEMS.filter((item) => {
      if (
        selectedDomainFilter !== 'all' &&
        getEquipmentDomainFilter(item) !== selectedDomainFilter
      ) {
        return false;
      }

      if (!normalized) {
        return true;
      }

      const haystack = [
        item.name,
        item.notes,
        item.vendor,
        item.dept,
        item.group,
        item.domain,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalized);
    });
  }, [query, selectedDomainFilter]);

  const groupedSummaries = useMemo<EquipmentGroupSummary[]>(() => {
    if (viewMode === 'all') return [];

    const map = new Map<string, EquipmentGroupSummary>();
    for (const item of searchFilteredItems) {
      const key = (viewMode === 'byType' ? item.domain : item.dept).trim();
      if (!key) continue;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        existing.totalQty += item.qty;
      } else {
        map.set(key, { name: key, count: 1, totalQty: item.qty });
      }
    }

    return Array.from(map.values());
  }, [searchFilteredItems, viewMode]);

  const filteredItems = useMemo(() => {
    if (viewMode === 'byType' && drillValue) {
      return searchFilteredItems.filter((item) => item.domain === drillValue);
    }
    if (viewMode === 'byDept' && drillValue) {
      return searchFilteredItems.filter((item) => item.dept === drillValue);
    }
    return searchFilteredItems;
  }, [searchFilteredItems, viewMode, drillValue]);

  const handleViewChange = (nextView: CatalogViewMode) => {
    setViewMode(nextView);
    setDrillValue(null);
  };

  const activeViewLabel =
    viewMode === 'byType'
      ? uiText.equipment.views.byType
      : viewMode === 'byDept'
        ? uiText.equipment.views.byDept
        : uiText.equipment.views.all;

  const showGroupGrid = viewMode !== 'all' && drillValue === null;

  return (
    <div className="equipment-page">
      <div className="equipment-header">
        <div>
          <h1 className="equipment-title">{uiText.equipment.pageTitle}</h1>
          <p className="equipment-subtitle">{uiText.equipment.pageSubtitle}</p>
        </div>

        <div className="u-inset-sm equipment-count-pill">
          <span className="font-mono tabular ltr-val" dir="ltr">{filteredItems.length}</span>
          <span>{uiText.equipment.countLabel}</span>
        </div>
      </div>

      <section className="u-card equipment-controls">
        <div
          ref={viewSwitcherRef}
          className="view-switcher seg-control u-inset-sm"
          role="tablist"
          aria-label={uiText.equipment.viewsLabel}
        >
          <span className="seg-pill" aria-hidden="true" style={viewPillStyle} />
          {(['byType', 'byDept', 'all'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={viewMode === mode}
              data-seg-active={viewMode === mode ? 'true' : undefined}
              className={`view-switcher-tab seg-tab ${viewMode === mode ? 'active' : ''}`}
              onClick={() => handleViewChange(mode)}
            >
              {uiText.equipment.views[mode]}
            </button>
          ))}
        </div>

        <div>
          <label className="f-label" htmlFor="ec-equipment-search">
            {uiText.equipment.searchLabel}
          </label>
          <input
            id="ec-equipment-search"
            type="search"
            className="f-input u-inset"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={uiText.equipment.searchPlaceholder}
          />
        </div>

        <div
          className="u-inset-sm category-pills"
          role="tablist"
          aria-label={uiText.domains.filterLabel}
        >
          {DOMAIN_FILTER_OPTIONS.map((option) => {
            const isSelected = selectedDomainFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`category-pill ${isSelected ? 'active' : ''}`}
                onClick={() => {
                  setSelectedDomainFilter(option.id);
                  setDrillValue(null);
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </section>

      {viewMode !== 'all' && drillValue !== null && (
        <nav className="u-card breadcrumb-bar" aria-label={activeViewLabel}>
          <div className="breadcrumb-trail">
            <button
              type="button"
              className="breadcrumb-link"
              onClick={() => setDrillValue(null)}
            >
              {activeViewLabel}
            </button>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">{renderBidiText(drillValue)}</span>
          </div>

          <button
            type="button"
            className="btn-neu"
            onClick={() => setDrillValue(null)}
          >
            {uiText.equipment.backButton}
          </button>
        </nav>
      )}

      {showGroupGrid ? (
        groupedSummaries.length === 0 ? (
          <section className="u-card equipment-empty">
            <h2 className="equipment-empty-title">{uiText.equipment.emptyTitle}</h2>
            <p className="equipment-empty-desc">{uiText.equipment.emptyDescription}</p>
          </section>
        ) : (
          <section className="equipment-groups-grid">
            {groupedSummaries.map((group) => (
              <button
                key={group.name}
                type="button"
                className="u-card equipment-group-card"
                onClick={() => setDrillValue(group.name)}
              >
                <div className="equipment-group-head">
                  <span className="u-inset-sm ec-emblem-well">
                    <HardwareEmblem kind={resolveHardwareKind(group.name)} size={18} />
                  </span>
                  <span className="equipment-group-title">{renderBidiText(group.name)}</span>
                </div>
                <div className="equipment-group-stats">
                  <span className="u-inset-sm equipment-group-pill">
                    <span className="font-mono tabular ltr-val" dir="ltr">{group.count}</span>
                    <span>{uiText.equipment.itemsUnit}</span>
                  </span>
                  <span className="u-inset-sm equipment-group-pill">
                    <span className="font-mono tabular ltr-val" dir="ltr">{group.totalQty}</span>
                    <span>{uiText.equipment.unitsLabel}</span>
                  </span>
                </div>
              </button>
            ))}
          </section>
        )
      ) : filteredItems.length === 0 ? (
        <section className="u-card equipment-empty">
          <h2 className="equipment-empty-title">{uiText.equipment.emptyTitle}</h2>
          <p className="equipment-empty-desc">{uiText.equipment.emptyDescription}</p>
        </section>
      ) : (
        <>
          {/* Wide Screen Compact Table */}
          <section className="u-card equipment-table-wrap">
            <table className="equipment-table">
              <thead>
                <tr>
                  <th>{uiText.equipment.columns.id}</th>
                  <th>{uiText.equipment.columns.name}</th>
                  <th>{uiText.equipment.columns.domain}</th>
                  <th>{uiText.equipment.columns.dept}</th>
                  <th>{uiText.equipment.columns.vendor}</th>
                  <th>{uiText.equipment.columns.qty}</th>
                  <th>{uiText.equipment.columns.notes}</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="equip-code-badge font-mono tabular ltr-val" dir="ltr">
                        {item.id}
                      </span>
                    </td>
                    <td>{renderBidiText(item.name)}</td>
                    <td>
                      {renderBidiText(item.domain)}
                      {item.group ? <> · {renderBidiText(item.group)}</> : ''}
                    </td>
                    <td>{renderBidiText(item.dept)}</td>
                    <td>{item.vendor.trim() ? renderBidiText(item.vendor.trim()) : uiText.equipment.emptyValue}</td>
                    <td>
                      <span className="font-mono tabular ltr-val" dir="ltr">{item.qty}</span>
                    </td>
                    <td>{item.notes.trim() ? renderBidiText(item.notes.trim()) : uiText.equipment.emptyValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Mobile Tactile Cards */}
          <section className="equipment-cards">
            {filteredItems.map((item) => (
              <article key={`mobile-${item.id}`} className="u-card equipment-mobile-card">
                <div className="equipment-mobile-top">
                  <div>
                    <span className="equip-code-badge font-mono tabular ltr-val" dir="ltr">
                      #{item.id}
                    </span>
                    <h2 className="equipment-mobile-name">{renderBidiText(item.name)}</h2>
                  </div>
                  <span className="u-inset-sm equip-status-badge active font-mono tabular ltr-val" dir="ltr">
                    {item.qty}
                  </span>
                </div>

                <div className="equipment-mobile-meta">
                  <div className="u-inset-sm equipment-meta-well">
                    <span className="equipment-meta-label">
                      {uiText.equipment.columns.domain}
                    </span>
                    <span className="equipment-meta-val">
                      {renderBidiText(item.domain)}
                      {item.group ? <> · {renderBidiText(item.group)}</> : ''}
                    </span>
                  </div>

                  <div className="u-inset-sm equipment-meta-well">
                    <span className="equipment-meta-label">
                      {uiText.equipment.columns.dept}
                    </span>
                    <span className="equipment-meta-val">{renderBidiText(item.dept)}</span>
                  </div>

                  <div className="u-inset-sm equipment-meta-well">
                    <span className="equipment-meta-label">
                      {uiText.equipment.columns.vendor}
                    </span>
                    <span className="equipment-meta-val">
                      {item.vendor.trim() ? renderBidiText(item.vendor.trim()) : uiText.equipment.emptyValue}
                    </span>
                  </div>

                  <div className="u-inset-sm equipment-meta-well">
                    <span className="equipment-meta-label">
                      {uiText.equipment.columns.notes}
                    </span>
                    <span className="equipment-meta-val">
                      {item.notes.trim() ? renderBidiText(item.notes.trim()) : uiText.equipment.emptyValue}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
