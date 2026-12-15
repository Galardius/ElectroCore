import { useState } from 'react';
import uiText from '../../content/ui.he.json';

export function HotWaterSimulator() {
  const [leadPump, setLeadPump] = useState<'P1' | 'P2'>('P1');
  const [targetTemp, setTargetTemp] = useState(62);

  const linePressure = leadPump === 'P1' ? '4.60' : '4.55';
  const flowRate = leadPump === 'P1' ? '18.4' : '18.1';

  return (
    <article className="u-card sim-card">
      <div className="sim-card-head">
        <div>
          <span className="sim-code font-mono ltr-val">{uiText.simulators.hotWater.code}</span>
          <h2 className="sim-title">{uiText.simulators.hotWater.title}</h2>
          <p className="sim-subtitle">{uiText.simulators.hotWater.subtitle}</p>
        </div>
        <span className="dot-mint" />
      </div>

      <div className="sim-metrics-grid">
        <div className="u-inset-sm sim-metric-well">
          <span className="sim-metric-label">{uiText.simulators.hotWater.leadPumpLabel}</span>
          <div className="sim-metric-val font-mono">
            <span className="ltr-val">{leadPump}</span>
          </div>
        </div>

        <div className="u-inset-sm sim-metric-well">
          <span className="sim-metric-label">{uiText.simulators.hotWater.supplyTempLabel}</span>
          <div className="sim-metric-val font-mono tabular">
            <span className="ltr-val">{targetTemp.toFixed(1)}</span>
            <span className="sim-unit ltr-val">°C</span>
          </div>
        </div>

        <div className="u-inset-sm sim-metric-well">
          <span className="sim-metric-label">{uiText.simulators.hotWater.linePressureLabel}</span>
          <div className="sim-metric-val font-mono tabular">
            <span className="ltr-val">{linePressure}</span>
            <span className="sim-unit ltr-val">BAR</span>
          </div>
        </div>
      </div>

      <div className="u-inset sim-slider-box">
        <div className="sim-slider-head">
          <label className="sim-metric-label" htmlFor="sim-hw-temp">
            {uiText.simulators.hotWater.targetTempLabel}
          </label>
          <span className="font-mono tabular ltr-val">
            {targetTemp} °C · {flowRate} m³/h
          </span>
        </div>
        <input
          id="sim-hw-temp"
          type="range"
          min={58}
          max={68}
          step={1}
          value={targetTemp}
          onChange={(e) => setTargetTemp(Number(e.target.value))}
          className="sim-range"
        />
      </div>

      <div className="sim-actions">
        <button
          type="button"
          className="btn-primary"
          onClick={() => setLeadPump((prev) => (prev === 'P1' ? 'P2' : 'P1'))}
        >
          {uiText.simulators.hotWater.toggleLeadBtn}
        </button>
      </div>
    </article>
  );
}
