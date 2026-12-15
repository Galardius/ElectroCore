import { useState } from 'react';
import uiText from '../../content/ui.he.json';

type WasherProgram = 'prewash' | 'wash' | 'thermal' | 'dry';

interface WasherMetrics {
  temp: string;
  pressure: string;
  detergent: string;
}

const PROGRAM_ORDER: WasherProgram[] = ['prewash', 'wash', 'thermal', 'dry'];

const PROGRAM_METRICS: Record<WasherProgram, WasherMetrics> = {
  prewash: { temp: '35.0', pressure: '2.60', detergent: '0' },
  wash: { temp: '55.0', pressure: '3.10', detergent: '45' },
  thermal: { temp: '93.0', pressure: '3.15', detergent: '0' },
  dry: { temp: '78.0', pressure: '0.00', detergent: '0' },
};

export function WasherSimulator() {
  const [programIndex, setProgramIndex] = useState(0);
  const program = PROGRAM_ORDER[programIndex];
  const metrics = PROGRAM_METRICS[program];

  const handleNext = () => {
    setProgramIndex((prev) => (prev + 1) % PROGRAM_ORDER.length);
  };

  const handleReset = () => {
    setProgramIndex(0);
  };

  return (
    <article className="u-card sim-card">
      <div className="sim-card-head">
        <div>
          <span className="sim-code font-mono ltr-val">{uiText.simulators.washer.code}</span>
          <h2 className="sim-title">{uiText.simulators.washer.title}</h2>
          <p className="sim-subtitle">{uiText.simulators.washer.subtitle}</p>
        </div>
        <span className="dot-mint" />
      </div>

      <div className="u-inset sim-stage-strip">
        <span className="sim-metric-label">{uiText.simulators.washer.programLabel}</span>
        <span className="sim-stage-value">{uiText.simulators.washer.programs[program]}</span>
      </div>

      <div className="sim-metrics-grid">
        <div className="u-inset-sm sim-metric-well">
          <span className="sim-metric-label">{uiText.simulators.washer.tempLabel}</span>
          <div className="sim-metric-val font-mono tabular">
            <span className="ltr-val">{metrics.temp}</span>
            <span className="sim-unit ltr-val">°C</span>
          </div>
        </div>

        <div className="u-inset-sm sim-metric-well">
          <span className="sim-metric-label">{uiText.simulators.washer.pressureLabel}</span>
          <div className="sim-metric-val font-mono tabular">
            <span className="ltr-val">{metrics.pressure}</span>
            <span className="sim-unit ltr-val">BAR</span>
          </div>
        </div>

        <div className="u-inset-sm sim-metric-well">
          <span className="sim-metric-label">{uiText.simulators.washer.detergentLabel}</span>
          <div className="sim-metric-val font-mono tabular">
            <span className="ltr-val">{metrics.detergent}</span>
            <span className="sim-unit ltr-val">ml</span>
          </div>
        </div>
      </div>

      <div className="sim-actions">
        <button type="button" className="btn-primary" onClick={handleNext}>
          {uiText.simulators.washer.runCycleBtn}
        </button>
        <button type="button" className="btn-neu" onClick={handleReset}>
          {uiText.simulators.washer.resetBtn}
        </button>
      </div>
    </article>
  );
}
