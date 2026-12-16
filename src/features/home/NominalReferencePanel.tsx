import { useState } from 'react';
import uiText from '../../content/ui.he.json';
import type { RouteId } from '../../domain/types';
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

const REFERENCE_SYSTEMS: ReferenceSystem[] = [
  { id: 'autoclave', ...uiText.home.referencePanel.systems.autoclave },
  { id: 'hotWater', ...uiText.home.referencePanel.systems.hotWater },
  { id: 'washer', ...uiText.home.referencePanel.systems.washer },
];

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
        <div key={activeSystem.id} className="ref-readout-body">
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
              <div className="ref-gauge-reading font-mono tabular" dir="ltr">
                <span>{activeSystem.primaryVal}</span>
                <span className="ref-gauge-unit">
                  {activeSystem.primaryUnit}
                </span>
              </div>
            </div>

            <div className="ref-gauge">
              <span className="ref-gauge-label">
                {activeSystem.secondaryLabel}
              </span>
              <div className="ref-gauge-reading font-mono tabular" dir="ltr">
                <span>{activeSystem.secondaryVal}</span>
                <span className="ref-gauge-unit">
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
