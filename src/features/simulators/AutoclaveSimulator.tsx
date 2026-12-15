import { useState } from 'react';
import uiText from '../../content/ui.he.json';

type AutoclaveStage = 'idle' | 'vacuum' | 'sterilize' | 'exhaust' | 'complete';

interface StageMetrics {
  pressure: string;
  temp: string;
  locked: boolean;
}

const STAGE_ORDER: AutoclaveStage[] = [
  'idle',
  'vacuum',
  'sterilize',
  'exhaust',
  'complete',
];

const STAGE_METRICS: Record<AutoclaveStage, StageMetrics> = {
  idle: { pressure: '0.00', temp: '24.5', locked: false },
  vacuum: { pressure: '-0.85', temp: '68.0', locked: true },
  sterilize: { pressure: '2.18', temp: '134.2', locked: true },
  exhaust: { pressure: '0.35', temp: '104.0', locked: true },
  complete: { pressure: '0.00', temp: '42.0', locked: false },
};

export function AutoclaveSimulator() {
  const [stageIndex, setStageIndex] = useState(0);
  const stage = STAGE_ORDER[stageIndex];
  const metrics = STAGE_METRICS[stage];

  const handleAdvance = () => {
    setStageIndex((prev) => (prev + 1) % STAGE_ORDER.length);
  };

  const handleReset = () => {
    setStageIndex(0);
  };

  return (
    <article className="u-card sim-card">
      <div className="sim-card-head">
        <div>
          <span className="sim-code font-mono ltr-val">{uiText.simulators.autoclave.code}</span>
          <h2 className="sim-title">{uiText.simulators.autoclave.title}</h2>
          <p className="sim-subtitle">{uiText.simulators.autoclave.subtitle}</p>
        </div>
        <span className={metrics.locked ? 'dot-orange' : 'dot-mint'} />
      </div>

      <div className="u-inset sim-stage-strip">
        <span className="sim-metric-label">{uiText.simulators.autoclave.stageLabel}</span>
        <span className="sim-stage-value">{uiText.simulators.autoclave.stages[stage]}</span>
      </div>

      <div className="sim-metrics-grid">
        <div className="u-inset-sm sim-metric-well">
          <span className="sim-metric-label">{uiText.simulators.autoclave.pressureLabel}</span>
          <div className="sim-metric-val font-mono tabular">
            <span className="ltr-val">{metrics.pressure}</span>
            <span className="sim-unit ltr-val">BAR</span>
          </div>
        </div>

        <div className="u-inset-sm sim-metric-well">
          <span className="sim-metric-label">{uiText.simulators.autoclave.tempLabel}</span>
          <div className="sim-metric-val font-mono tabular">
            <span className="ltr-val">{metrics.temp}</span>
            <span className="sim-unit ltr-val">°C</span>
          </div>
        </div>

        <div className="u-inset-sm sim-metric-well">
          <span className="sim-metric-label">{uiText.simulators.autoclave.doorLabel}</span>
          <div className="sim-metric-val">
            <span>
              {metrics.locked
                ? uiText.simulators.autoclave.doorLocked
                : uiText.simulators.autoclave.doorOpen}
            </span>
          </div>
        </div>
      </div>

      <div className="sim-actions">
        <button type="button" className="btn-primary" onClick={handleAdvance}>
          {uiText.simulators.autoclave.startBtn}
        </button>
        <button type="button" className="btn-neu" onClick={handleReset}>
          {uiText.simulators.autoclave.resetBtn}
        </button>
      </div>
    </article>
  );
}
