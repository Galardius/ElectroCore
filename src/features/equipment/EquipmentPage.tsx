import { useMemo, useState } from 'react';
import uiText from '../../content/ui.he.json';
import equipmentData from '../../data/equipment.json';
import type { EquipmentItem } from '../../domain/types';
import './EquipmentPage.css';

const ITEMS = equipmentData as EquipmentItem[];
const ALL_DOMAIN = '__all__';

export function EquipmentPage() {
  const [query, setQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>(ALL_DOMAIN);

  const domains = useMemo(() => {
    const unique = new Set<string>();
    for (const item of ITEMS) {
      if (item.domain.trim()) {
        unique.add(item.domain);
      }
    }
    return Array.from(unique);
  }, []);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return ITEMS.filter((item) => {
      if (selectedDomain !== ALL_DOMAIN && item.domain !== selectedDomain) {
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
  }, [query, selectedDomain]);

  return (
    <div className="equipment-page">
      <div className="equipment-header">
        <div>
          <h1 className="equipment-title">{uiText.equipment.pageTitle}</h1>
          <p className="equipment-subtitle">{uiText.equipment.pageSubtitle}</p>
        </div>

        <div className="u-inset-sm equipment-count-pill">
          <span className="font-mono tabular ltr-val">{filteredItems.length}</span>
          <span>{uiText.equipment.countLabel}</span>
        </div>
      </div>

      <section className="u-card equipment-controls">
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

        <div className="u-inset-sm category-pills" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={selectedDomain === ALL_DOMAIN}
            className={`category-pill ${selectedDomain === ALL_DOMAIN ? 'active' : ''}`}
            onClick={() => setSelectedDomain(ALL_DOMAIN)}
          >
            {uiText.equipment.allCategories}
          </button>

          {domains.map((domain) => (
            <button
              key={domain}
              type="button"
              role="tab"
              aria-selected={selectedDomain === domain}
              className={`category-pill ${selectedDomain === domain ? 'active' : ''}`}
              onClick={() => setSelectedDomain(domain)}
            >
              {domain}
            </button>
          ))}
        </div>
      </section>

      {filteredItems.length === 0 ? (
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
                      <span className="equip-code-badge font-mono tabular ltr-val">
                        {item.id}
                      </span>
                    </td>
                    <td>{item.name}</td>
                    <td>
                      {item.domain}
                      {item.group ? ` · ${item.group}` : ''}
                    </td>
                    <td>{item.dept}</td>
                    <td>{item.vendor.trim() || uiText.equipment.emptyValue}</td>
                    <td>
                      <span className="font-mono tabular ltr-val">{item.qty}</span>
                    </td>
                    <td>{item.notes.trim() || uiText.equipment.emptyValue}</td>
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
                    <span className="equip-code-badge font-mono tabular ltr-val">
                      #{item.id}
                    </span>
                    <h2 className="equipment-mobile-name">{item.name}</h2>
                  </div>
                  <span className="u-inset-sm equip-status-badge active font-mono tabular ltr-val">
                    {item.qty}
                  </span>
                </div>

                <div className="equipment-mobile-meta">
                  <div className="u-inset-sm equipment-meta-well">
                    <span className="equipment-meta-label">
                      {uiText.equipment.columns.domain}
                    </span>
                    <span className="equipment-meta-val">
                      {item.domain}
                      {item.group ? ` · ${item.group}` : ''}
                    </span>
                  </div>

                  <div className="u-inset-sm equipment-meta-well">
                    <span className="equipment-meta-label">
                      {uiText.equipment.columns.dept}
                    </span>
                    <span className="equipment-meta-val">{item.dept}</span>
                  </div>

                  <div className="u-inset-sm equipment-meta-well">
                    <span className="equipment-meta-label">
                      {uiText.equipment.columns.vendor}
                    </span>
                    <span className="equipment-meta-val">
                      {item.vendor.trim() || uiText.equipment.emptyValue}
                    </span>
                  </div>

                  <div className="u-inset-sm equipment-meta-well">
                    <span className="equipment-meta-label">
                      {uiText.equipment.columns.notes}
                    </span>
                    <span className="equipment-meta-val">
                      {item.notes.trim() || uiText.equipment.emptyValue}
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
