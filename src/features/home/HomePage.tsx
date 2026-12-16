import uiText from '../../content/ui.he.json';
import type { RouteId } from '../../domain/types';
import { renderBidiText } from '../../shared/renderBidiText';
import { GlobalQuickSearch } from './GlobalQuickSearch';
import { NominalReferencePanel } from './NominalReferencePanel';
import { WeeklyPmCard } from './WeeklyPmCard';
import './HomePage.css';

export interface HomePageProps {
  onNavigate: (route: RouteId, query?: string) => void;
  onOpenInspection: (templateId: string) => void;
}

export function HomePage({ onNavigate, onOpenInspection }: HomePageProps) {
  return (
    <div className="home-hud">
      {/* Right Column (60% in RTL): Quick Search, Active Weekly PM, 5 Modules */}
      <div className="hud-primary-col">
        <GlobalQuickSearch
          onNavigate={onNavigate}
          onOpenInspection={onOpenInspection}
        />

        <WeeklyPmCard
          onNavigate={onNavigate}
          onOpenInspection={onOpenInspection}
        />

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
        <NominalReferencePanel
          onNavigate={onNavigate}
          onOpenInspection={onOpenInspection}
        />
      </aside>
    </div>
  );
}
