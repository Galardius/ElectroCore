import { useMemo, useState } from 'react';
import uiText from '../../content/ui.he.json';
import contactsData from '../../data/contacts.json';
import type { ContactEntry } from '../../domain/types';
import { renderBidiText } from '../../shared/renderBidiText';
import { extractTelLinks, extractWhatsappHref } from './contactLinks';
import './ContactsPage.css';

const CONTACTS = contactsData as ContactEntry[];
const ALL_CATEGORY = '__all__';

export interface ContactsPageProps {
  initialQuery?: string;
}

export function ContactsPage({ initialQuery = '' }: ContactsPageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORY);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const entry of CONTACTS) {
      if (entry.category?.trim()) {
        unique.add(entry.category.trim());
      }
    }
    return Array.from(unique);
  }, []);

  const filteredContacts = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return CONTACTS.filter((entry) => {
      if (selectedCategory !== ALL_CATEGORY && entry.category !== selectedCategory) {
        return false;
      }
      if (!normalized) {
        return true;
      }

      const haystack = [
        entry.name ?? '',
        entry.company ?? '',
        entry.role,
        entry.phone,
        entry.mobile ?? '',
        entry.category ?? '',
        entry.notes ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalized);
    });
  }, [query, selectedCategory]);

  const renderActions = (entry: ContactEntry) => {
    const telLinks = extractTelLinks(entry.mobile ?? entry.phone);
    const waHref = extractWhatsappHref(entry.whatsapp);

    return (
      <>
        {telLinks.map((tel) => (
          <a
            key={tel.href}
            href={tel.href}
            className="btn-neu contact-action-link"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <span>{uiText.contacts.callButton}</span>
            {telLinks.length > 1 && (
              <span className="ltr-val font-mono tabular contact-action-num" dir="ltr">{tel.display}</span>
            )}
          </a>
        ))}
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-neu contact-action-link"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            <span>{uiText.contacts.whatsappButton}</span>
          </a>
        )}
      </>
    );
  };

  return (
    <div className="contacts-page">
      <div className="contacts-header">
        <div>
          <h1 className="contacts-title">{uiText.contacts.pageTitle}</h1>
          <p className="contacts-subtitle">{uiText.contacts.pageSubtitle}</p>
        </div>

        <div className="u-inset-sm contacts-count-pill">
          <span className="font-mono tabular ltr-val" dir="ltr">{filteredContacts.length}</span>
          <span>{uiText.contacts.countLabel}</span>
        </div>
      </div>

      <section className="u-card contacts-controls">
        <div>
          <label className="f-label" htmlFor="ec-contacts-search">
            {uiText.contacts.searchLabel}
          </label>
          <input
            id="ec-contacts-search"
            type="search"
            className="f-input u-inset"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={uiText.contacts.searchPlaceholder}
          />
        </div>

        <div
          className="u-inset-sm contacts-category-pills"
          role="tablist"
          aria-label={uiText.contacts.categoriesLabel}
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === ALL_CATEGORY}
            className={`contacts-category-pill ${selectedCategory === ALL_CATEGORY ? 'active' : ''}`}
            onClick={() => setSelectedCategory(ALL_CATEGORY)}
          >
            {uiText.contacts.allCategories}
          </button>

          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`contacts-category-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {filteredContacts.length === 0 ? (
        <section className="u-card contacts-empty">
          <h2 className="contacts-empty-title">{uiText.contacts.emptyTitle}</h2>
          <p className="contacts-empty-desc">{uiText.contacts.emptyDescription}</p>
        </section>
      ) : (
        <>
          {/* Desktop Table */}
          <section className="u-card contacts-table-wrap">
            <table className="contacts-table">
              <thead>
                <tr>
                  <th>{uiText.contacts.columns.name}</th>
                  <th>{uiText.contacts.columns.category}</th>
                  <th>{uiText.contacts.columns.role}</th>
                  <th>{uiText.contacts.columns.phone}</th>
                  <th>{uiText.contacts.columns.notes}</th>
                  <th>{uiText.contacts.columns.actions}</th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.map((entry) => {
                  const displayName = entry.name || entry.company || entry.role;
                  return (
                    <tr key={entry.id}>
                      <td className="contact-name-cell">{renderBidiText(displayName)}</td>
                      <td>
                        {entry.category ? (
                          <span className="u-inset-sm contact-category-badge">
                            {entry.category}
                          </span>
                        ) : (
                          uiText.contacts.emptyValue
                        )}
                      </td>
                      <td>{renderBidiText(entry.role)}</td>
                      <td>
                        <span className="contact-phone-text font-mono tabular ltr-val" dir="ltr">
                          {entry.phone}
                        </span>
                      </td>
                      <td>{entry.notes?.trim() ? renderBidiText(entry.notes.trim()) : uiText.contacts.emptyValue}</td>
                      <td>
                        <div className="contact-actions-row">{renderActions(entry)}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          {/* Mobile Tactile Cards */}
          <section className="contacts-cards">
            {filteredContacts.map((entry) => {
              const displayName = entry.name || entry.company || entry.role;
              return (
                <article key={`mobile-${entry.id}`} className="u-card contact-mobile-card">
                  <div className="contact-mobile-top">
                    <h2 className="contact-mobile-name">{renderBidiText(displayName)}</h2>
                    {entry.category && (
                      <span className="u-inset-sm contact-category-badge">
                        {entry.category}
                      </span>
                    )}
                  </div>

                  <p className="contact-mobile-role">{renderBidiText(entry.role)}</p>

                  <div className="contact-mobile-meta">
                    <div className="u-inset-sm contact-meta-well">
                      <span className="contact-meta-label">
                        {uiText.contacts.columns.phone}
                      </span>
                      <span className="contact-meta-val font-mono tabular ltr-val" dir="ltr">
                        {entry.phone}
                      </span>
                    </div>

                    {entry.email && (
                      <div className="u-inset-sm contact-meta-well">
                        <span className="contact-meta-label">
                          {uiText.contacts.emailLabel}
                        </span>
                        <span className="contact-meta-val font-mono ltr-val" dir="ltr">
                          {entry.email}
                        </span>
                      </div>
                    )}

                    {entry.notes && (
                      <div className="u-inset-sm contact-meta-well">
                        <span className="contact-meta-label">
                          {uiText.contacts.columns.notes}
                        </span>
                        <span className="contact-meta-val">{renderBidiText(entry.notes)}</span>
                      </div>
                    )}
                  </div>

                  <div className="contact-mobile-actions">{renderActions(entry)}</div>
                </article>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
