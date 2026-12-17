import { useState } from 'react';
import uiText from '../../content/ui.he.json';
import type { RouteId } from '../../domain/types';
import { HardwareEmblem, LedIndicator } from '../../shared/ElectroElements';
import type { HardwareKind } from '../../shared/hardwareKind';
import { renderBidiText } from '../../shared/renderBidiText';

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

export interface NominalReferencePanelProps {
  onNavigate: (route: RouteId, query?: string) => void;
  onOpenInspection: (templateId: string) => void;
}

const GAUGE_RATIOS: Record<ReferenceSystemId, { primary: number; secondary: number }> = {
  autoclave: { primary: 0.78, secondary: 0.84 },
  hotWater: { primary: 0.62, secondary: 0.7 },
  washer: { primary: 0.82, secondary: 0.58 },
};

const SYSTEM_EMBLEMS: Record<ReferenceSystemId, HardwareKind> = {
  autoclave: 'chamber',
  hotWater: 'pump',
  washer: 'motor',
};

const REFERENCE_SYSTEMS: ReferenceSystem[] = [
  { id: 'autoclave', ...uiText.home.referencePanel.systems.autoclave },
  { id: 'hotWater', ...uiText.home.referencePanel.systems.hotWater },
  { id: 'washer', ...uiText.home.referencePanel.systems.washer },
];

function MiniDialGauge({ ratio }: { ratio: number }) {
  const clamped = Math.max(0.08, Math.min(0.95, ratio));
  const arcLength = 56.55;
  const dashOffset = arcLength * (1 - clamped);
  const angleDeg = -90 + clamped * 180;

  return (
    <svg
      className="ref-mini-dial"
      viewBox="0 0 48 28"
      width="46"
      height="27"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M 6 24 A 18 18 0 0 1 42 24"
        stroke="var(--border-strong)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M 6 24 A 18 18 0 0 1 42 24"
        stroke="var(--accent-orange)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray={arcLength}
        strokeDashoffset={dashOffset}
        className="ref-mini-dial-arc"
      />
      <g
        style={{ transform: `rotate(${angleDeg}deg)` }}
        className="ref-mini-dial-needle"
      >
        <line
          x1="24"
          y1="24"
          x2="24"
          y2="11"
          stroke="var(--text-primary)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
      <circle cx="24" cy="24" r="2.6" fill="var(--accent-orange)" />
    </svg>
  );
}

export function NominalReferencePanel({
  onNavigate,
  onOpenInspection,
}: NominalReferencePanelProps) {
  const [selectedSystemId, setSelectedSystemId] =
    useState<ReferenceSystemId>('autoclave');

  const activeSystem =
    REFERENCE_SYSTEMS.find((sys) => sys.id === selectedSystemId) ??
    REFERENCE_SYSTEMS[0];

  return (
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
              <div className="ref-system-top">
                <span className="ref-system-code font-mono ltr-val" dir="ltr">
                  {sys.code}
                </span>
                <HardwareEmblem
                  kind={SYSTEM_EMBLEMS[sys.id]}
                  size={16}
                  className="ref-system-emblem"
                />
              </div>
              <span className="ref-system-name">
                {renderBidiText(sys.name)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="u-inset ref-readout" role="tabpanel">
        <div className="ref-readout-body">
          <div className="ref-readout-meta">
            <span className="ref-location">
              {renderBidiText(activeSystem.name)} • {activeSystem.location}
            </span>
            <span className="ref-spec-wrap">
              <LedIndicator state="mint" />
              <span className="ref-spec-tag">{activeSystem.specTag}</span>
            </span>
          </div>

          <div className="ref-values">
            <div className="ref-gauge">
              <span className="ref-gauge-label">
                {activeSystem.primaryLabel}
              </span>
              <div className="ref-gauge-body">
                <MiniDialGauge ratio={GAUGE_RATIOS[activeSystem.id].primary} />
                <div className="ref-gauge-reading font-mono tabular" dir="ltr">
                  <span>{activeSystem.primaryVal}</span>
                  <span className="ref-gauge-unit">
                    {activeSystem.primaryUnit}
                  </span>
                </div>
              </div>
            </div>

            <div className="ref-gauge">
              <span className="ref-gauge-label">
                {activeSystem.secondaryLabel}
              </span>
              <div className="ref-gauge-body">
                <MiniDialGauge ratio={GAUGE_RATIOS[activeSystem.id].secondary} />
                <div className="ref-gauge-reading font-mono tabular" dir="ltr">
                  <span>{activeSystem.secondaryVal}</span>
                  <span className="ref-gauge-unit">
                    {activeSystem.secondaryUnit}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="ref-nominal">
            <span>{uiText.home.referencePanel.nominalLabel}</span>
            <span className="font-mono tabular ltr-val" dir="ltr">
              {activeSystem.nominal}
            </span>
          </div>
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
  );
}
