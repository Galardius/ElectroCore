import { useState } from 'react';
import uiText from '../../content/ui.he.json';
import type { RouteId } from '../../domain/types';
import './HomePage.css';

type TelemetrySystemId = 'autoclave' | 'hotWater' | 'washer';

interface TelemetrySystem {
  id: TelemetrySystemId;
  code: string;
  name: string;
  location: string;
  status: string;
  primaryLabel: string;
  primaryVal: string;
  primaryUnit: string;
  secondaryLabel: string;
  secondaryVal: string;
  secondaryUnit: string;
  nominal: string;
  progressLabel: string;
  progress: number;
}

export interface HomePageProps {
  onNavigate: (route: RouteId) => void;
}

const TELEMETRY_SYSTEMS: TelemetrySystem[] = [
  { id: 'autoclave', ...uiText.home.telemetry.systems.autoclave },
  { id: 'hotWater', ...uiText.home.telemetry.systems.hotWater },
  { id: 'washer', ...uiText.home.telemetry.systems.washer },
];

const LTR_TOKEN_RE = /([A-Za-z0-9#][A-Za-z0-9#./:-]*|°C)/g;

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

export function HomePage({ onNavigate }: HomePageProps) {
  const [selectedSystemId, setSelectedSystemId] = useState<TelemetrySystemId>('autoclave');

  const activeSystem =
    TELEMETRY_SYSTEMS.find((sys) => sys.id === selectedSystemId) ?? TELEMETRY_SYSTEMS[0];

  return (
    <div className="home-page">
      {/* Compact Operational Hero + Live 3-System Telemetry */}
      <section className="u-card home-hero">
        <div className="home-hero-copy">
          <div className="u-inset-sm home-eyebrow">
            <span className="dot-mint" />
            <span>{uiText.home.hero.eyebrow}</span>
          </div>
          <h1 className="home-hero-title">{uiText.home.hero.title}</h1>
          <p className="home-hero-subtitle">{uiText.home.hero.subtitle}</p>
          <div className="home-hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('inspection')}
            >
              <span>{renderBidiText(uiText.home.hero.primaryCta)}</span>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
          </div>
        </div>

        <div className="u-inset telemetry-panel">
          <div className="telemetry-header">
            <div>
              <div className="telemetry-title">{uiText.home.telemetry.title}</div>
              <div className="telemetry-sub">{uiText.home.telemetry.subtitle}</div>
            </div>
            <span className="dot-orange" />
          </div>

          <div className="telemetry-tabs" role="tablist" aria-label={uiText.home.telemetry.title}>
            {TELEMETRY_SYSTEMS.map((sys) => {
              const isSelected = sys.id === activeSystem.id;
              return (
                <button
                  key={sys.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`telemetry-tab ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedSystemId(sys.id)}
                >
                  <div className="telemetry-tab-top">
                    <span className="telemetry-code font-mono ltr-val">{sys.code}</span>
                    <span className="dot-mint" />
                  </div>
                  <span className="telemetry-tab-name">{renderBidiText(sys.name)}</span>
                </button>
              );
            })}
          </div>

          <div className="telemetry-readout" role="tabpanel">
            <div className="telemetry-readout-meta">
              <span className="telemetry-location">
                {renderBidiText(activeSystem.name)} • {activeSystem.location}
              </span>
              <span className="telemetry-status">
                <span className="dot-mint" />
                <span>{activeSystem.status}</span>
              </span>
            </div>

            <div className="telemetry-values">
              <div className="telemetry-gauge">
                <span className="telemetry-gauge-label">{activeSystem.primaryLabel}</span>
                <div className="telemetry-gauge-reading font-mono tabular">
                  <span className="ltr-val">{activeSystem.primaryVal}</span>
                  <span className="telemetry-gauge-unit ltr-val">{activeSystem.primaryUnit}</span>
                </div>
              </div>

              <div className="telemetry-gauge">
                <span className="telemetry-gauge-label">{activeSystem.secondaryLabel}</span>
                <div className="telemetry-gauge-reading font-mono tabular">
                  <span className="ltr-val">{activeSystem.secondaryVal}</span>
                  <span className="telemetry-gauge-unit ltr-val">{activeSystem.secondaryUnit}</span>
                </div>
              </div>
            </div>

            <div>
              <div className="tele-prog-meta">
                <span>{activeSystem.progressLabel}</span>
                <span className="font-mono tabular ltr-val">{activeSystem.progress}%</span>
              </div>
              <div className="u-inset-sm prog-track">
                <div
                  className="prog-fill"
                  style={{ width: `${activeSystem.progress}%` }}
                />
              </div>
            </div>

            <div className="telemetry-nominal">
              <span>{uiText.home.telemetry.nominalLabel}</span>
              <span className="font-mono tabular ltr-val">{activeSystem.nominal}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Column Metrics Strip */}
      <section className="home-metrics">
        {uiText.home.metrics.map((metric) => (
          <article key={metric.id} className="u-card metric-card">
            <div className="metric-card-top">
              <span className="metric-label">{renderBidiText(metric.label)}</span>
              <span className="metric-unit font-mono ltr-val">{metric.unit}</span>
            </div>
            <div className="metric-value-row">
              <span className="metric-value font-tech tabular ltr-val">{metric.value}</span>
            </div>
            <span className="metric-note">{metric.note}</span>
          </article>
        ))}
      </section>

      {/* 3 Capability Cards */}
      <section className="capabilities-section">
        <h2 className="section-heading">{uiText.home.capabilitiesTitle}</h2>
        <div className="capabilities-grid">
          {uiText.home.capabilities.map((cap) => (
            <article key={cap.id} className="u-card capability-card">
              <div className="capability-body">
                <h3 className="capability-title">{renderBidiText(cap.title)}</h3>
                <p className="capability-desc">{cap.description}</p>
              </div>
              <div className="capability-footer">
                <button
                  type="button"
                  className="btn-neu"
                  onClick={() => onNavigate(cap.route as RouteId)}
                >
                  {cap.actionLabel}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
