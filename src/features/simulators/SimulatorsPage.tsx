import uiText from '../../content/ui.he.json';
import { AutoclaveSimulator } from './AutoclaveSimulator';
import { HotWaterSimulator } from './HotWaterSimulator';
import { WasherSimulator } from './WasherSimulator';
import './SimulatorsPage.css';

export function SimulatorsPage() {
  return (
    <div className="simulators-page">
      <div className="simulators-header">
        <h1 className="simulators-title">{uiText.simulators.pageTitle}</h1>
        <p className="simulators-subtitle">{uiText.simulators.pageSubtitle}</p>
      </div>

      <section className="simulators-grid">
        <AutoclaveSimulator />
        <HotWaterSimulator />
        <WasherSimulator />
      </section>
    </div>
  );
}
