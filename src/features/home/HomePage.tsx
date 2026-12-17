import { useCallback, useState, type ReactNode } from 'react';
import uiText from '../../content/ui.he.json';
import type { RouteId } from '../../domain/types';
import { Toast } from '../../shared/Toast';
import { renderBidiText } from '../../shared/renderBidiText';
import { GlobalQuickSearch } from './GlobalQuickSearch';
import { NominalReferencePanel } from './NominalReferencePanel';
import { QuarterlyCalendarPanel } from './QuarterlyCalendarPanel';
import './HomePage.css';

export interface HomePageProps {
  onNavigate: (route: RouteId, query?: string) => void;
  onOpenInspection: (templateId: string) => void;
}

function getModuleIcon(route: string): ReactNode {
  switch (route) {
    case 'maintenance':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
          <path d="M8 14h2M12 14h4" />
        </svg>
      );
    case 'inspection':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 8h6" />
          <path d="M9 13l2 2 4-4" />
        </svg>
      );
    case 'equipment':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="6" rx="1.5" />
          <rect x="3" y="14" width="18" height="6" rx="1.5" />
          <path d="M7 7h.01M7 17h.01M11 7h6M11 17h6" />
        </svg>
      );
    case 'guides':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <path d="M12 9v4M12 17h.01" />
        </svg>
      );
    default:
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );
  }
}

export function HomePage({ onNavigate, onOpenInspection }: HomePageProps) {
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({
    message: '',
    visible: false,
  });

  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true });
  }, []);

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  return (
    <div className="home-hud">
      {/* Right Column (60% in RTL): Unified Search + Quarterly Calendar Board, 5 Modules */}
      <div className="hud-primary-col">
        <section className="u-card hud-unified-card">
          <GlobalQuickSearch
            onNavigate={onNavigate}
            onOpenInspection={onOpenInspection}
            onToast={showToast}
          />

          <div className="hairline-divider" aria-hidden="true" />

          <QuarterlyCalendarPanel
            onNavigate={onNavigate}
            onOpenInspection={onOpenInspection}
          />
        </section>

        {/* 5 Module Quick-Access Grid */}
        <section className="hud-modules-section">
          <h2 className="hud-section-heading">{uiText.home.modulesTitle}</h2>
          <div className="hud-modules-grid">
            {uiText.home.modules.map((mod) => (
              <article key={mod.id} className="u-card hud-module-card">
                <div className="hud-module-body">
                  <div className="hud-module-header">
                    <span className="u-inset-sm hud-module-icon">
                      {getModuleIcon(mod.route)}
                    </span>
                    <h3 className="hud-module-title">{renderBidiText(mod.title)}</h3>
                  </div>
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
        <NominalReferencePanel
          onNavigate={onNavigate}
          onOpenInspection={onOpenInspection}
        />
      </aside>

      <Toast message={toast.message} visible={toast.visible} onHide={hideToast} />
    </div>
  );
}
