import { useCallback, useRef, useState } from 'react';
import uiText from '../../content/ui.he.json';
import checklistsData from '../../data/checklists.json';
import type { ChecklistTemplate } from '../../domain/types';
import { LedIndicator, TelemetryBar } from '../../shared/ElectroElements';
import { renderBidiText } from '../../shared/renderBidiText';
import { SignaturePad } from '../../shared/SignaturePad';
import { Toast } from '../../shared/Toast';
import { useSlidingPill } from '../../shared/useSlidingPill';
import { A4SheetPreview, type CheckStatus } from './A4SheetPreview';
import './InspectionPage.css';

const TEMPLATES = checklistsData as ChecklistTemplate[];

function formatCurrentDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export interface InspectionPageProps {
  initialTemplateId?: string;
}

export function InspectionPage({ initialTemplateId }: InspectionPageProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    if (initialTemplateId && TEMPLATES.some((tpl) => tpl.id === initialTemplateId)) {
      return initialTemplateId;
    }
    return TEMPLATES[0]?.id || '';
  });
  const [techName, setTechName] = useState('');
  const [techId, setTechId] = useState('');
  const [notes, setNotes] = useState('');
  const [signaturePng, setSignaturePng] = useState<string | null>(null);
  const [sigResetKey, setSigResetKey] = useState(0);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({
    message: '',
    visible: false,
  });
  const [statusesByTemplate, setStatusesByTemplate] = useState<
    Record<string, Record<number, CheckStatus>>
  >({});
  const [inspectionTimestamp, setInspectionTimestamp] = useState<string>(() =>
    formatCurrentDateTime(new Date()),
  );

  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true });
  }, []);

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  const formSectionRef = useRef<HTMLDivElement | null>(null);
  const previewSectionRef = useRef<HTMLDivElement | null>(null);
  const equipSegRef = useRef<HTMLDivElement | null>(null);

  const activeTemplate =
    TEMPLATES.find((tpl) => tpl.id === selectedTemplateId) ?? TEMPLATES[0];

  const equipPillStyle = useSlidingPill(equipSegRef, activeTemplate?.id ?? '');
  const shortLabels = uiText.inspection.equipmentShortLabels as Record<string, string>;

  const currentStatuses = activeTemplate
    ? (statusesByTemplate[activeTemplate.id] ?? {})
    : {};

  const totalItems = activeTemplate?.items.length ?? 0;
  const passCount = Object.values(currentStatuses).filter((s) => s === 'pass').length;
  const failCount = Object.values(currentStatuses).filter((s) => s === 'fail').length;
  const checkedCount = passCount + failCount;

  const handleStatusChange = (itemIndex: number, nextStatus: CheckStatus) => {
    if (!activeTemplate) return;
    setStatusesByTemplate((prev) => ({
      ...prev,
      [activeTemplate.id]: {
        ...(prev[activeTemplate.id] ?? {}),
        [itemIndex]: nextStatus,
      },
    }));
  };

  const getScrollBehavior = (): ScrollBehavior =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';

  const scrollToPreview = () => {
    previewSectionRef.current?.scrollIntoView({
      behavior: getScrollBehavior(),
      block: 'start',
    });
  };

  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({
      behavior: getScrollBehavior(),
      block: 'start',
    });
  };

  const handleSelectTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    setInspectionTimestamp(formatCurrentDateTime(new Date()));
  };

  const handleResetForm = () => {
    setTechName('');
    setTechId('');
    setNotes('');
    setSignaturePng(null);
    setSigResetKey((prev) => prev + 1);
    setInspectionTimestamp(formatCurrentDateTime(new Date()));
    if (activeTemplate) {
      setStatusesByTemplate((prev) => {
        const next = { ...prev };
        delete next[activeTemplate.id];
        return next;
      });
    }
    showToast(uiText.inspection.toast.formReset);
  };

  const handlePrint = () => {
    showToast(uiText.inspection.toast.printLaunched);
    window.print();
  };

  if (!activeTemplate) {
    return null;
  }

  return (
    <div className="inspection-page">
      <div className="inspection-topbar no-print">
        <div className="inspection-heading">
          <h1 className="inspection-title">{renderBidiText(uiText.inspection.pageTitle)}</h1>
          <p className="inspection-subtitle">{uiText.inspection.pageSubtitle}</p>
        </div>

        <div className="inspection-topbar-actions">
          <button
            type="button"
            className="btn-neu mobile-preview-btn"
            onClick={scrollToPreview}
          >
            {renderBidiText(uiText.inspection.previewJump)}
          </button>
        </div>
      </div>

      <div className="inspection-workspace">
        {/* Right Column (in RTL): Form & Signature */}
        <div ref={formSectionRef} className="u-card inspection-form-card no-print">
          <div className="form-card-header">
            <div className="form-card-heading">
              <div className="form-eyebrow">
                <span className="font-mono tabular ltr-val" dir="ltr">{uiText.inspection.formEyebrowNum}</span>
                <span>{uiText.inspection.formEyebrowText}</span>
              </div>
              <h2 className="form-card-title">{uiText.inspection.formHeading}</h2>
            </div>
            <button
              type="button"
              className="btn-neu btn-neu-sm"
              onClick={handleResetForm}
            >
              {uiText.inspection.resetButton}
            </button>
          </div>

          <div className="equip-tabs-group">
            <span className="f-label">{uiText.inspection.equipmentSelectorLabel}</span>
            <div
              ref={equipSegRef}
              className="equip-seg seg-control u-inset-sm"
              role="tablist"
              aria-label={uiText.inspection.equipmentSelectorLabel}
            >
              <span className="seg-pill" aria-hidden="true" style={equipPillStyle} />
              {TEMPLATES.map((tpl) => {
                const isSelected = tpl.id === activeTemplate.id;
                const displayLabel = shortLabels[tpl.id] ?? tpl.title;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    data-seg-active={isSelected ? 'true' : undefined}
                    className={`equip-seg-tab seg-tab ${isSelected ? 'active' : ''}`}
                    onClick={() => handleSelectTemplate(tpl.id)}
                  >
                    {renderBidiText(displayLabel)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="tech-fields-grid">
            <div>
              <label className="f-label" htmlFor="ec-tech-name">
                {uiText.inspection.techNameLabel}
              </label>
              <input
                id="ec-tech-name"
                type="text"
                className="f-input u-inset"
                value={techName}
                onChange={(e) => setTechName(e.target.value)}
                placeholder={uiText.inspection.techNamePlaceholder}
              />
            </div>

            <div>
              <label className="f-label" htmlFor="ec-tech-id">
                {uiText.inspection.techIdLabel}
              </label>
              <input
                id="ec-tech-id"
                type="text"
                className="f-input u-inset font-mono"
                dir="ltr"
                value={techId}
                onChange={(e) => setTechId(e.target.value)}
                placeholder={uiText.inspection.techIdPlaceholder}
              />
            </div>
          </div>

          <div className="checklist-section">
            <div className="checklist-header-bar">
              <span className="f-label">{uiText.inspection.checklistHeading}</span>
              <div className="checklist-telemetry-meta">
                <span className="checklist-led-stat font-mono tabular ltr-val">
                  <LedIndicator state={passCount > 0 ? 'mint' : 'off'} />
                  <span>{passCount}</span>
                </span>
                <span className="checklist-led-stat font-mono tabular ltr-val">
                  <LedIndicator state={failCount > 0 ? 'red' : 'off'} />
                  <span>{failCount}</span>
                </span>
                <span className="checklist-progress-count font-mono tabular ltr-val">
                  {checkedCount}/{totalItems}
                </span>
              </div>
            </div>
            <TelemetryBar completed={checkedCount} total={totalItems} hasFail={failCount > 0} />
            <div className="checklist-items">
              {activeTemplate.items.map((itemText, idx) => {
                const status = currentStatuses[idx];
                const rowLedState = status === 'pass' ? 'mint' : status === 'fail' ? 'red' : 'off';
                return (
                  <div key={`${activeTemplate.id}-${idx}`} className="u-inset-sm checklist-row">
                    <div className="checklist-item-text">
                      <LedIndicator state={rowLedState} />
                      <span className="checklist-item-idx font-mono tabular ltr-val" dir="ltr">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{renderBidiText(itemText)}</span>
                    </div>

                    <div className="state-toggle u-inset" role="group" aria-label={itemText}>
                      <button
                        type="button"
                        aria-pressed={status === 'pass'}
                        className={`state-btn ${status === 'pass' ? 'active-pass' : ''}`}
                        onClick={() => handleStatusChange(idx, 'pass')}
                      >
                        {uiText.inspection.statusPass}
                      </button>
                      <button
                        type="button"
                        aria-pressed={status === 'fail'}
                        className={`state-btn ${status === 'fail' ? 'active-fail' : ''}`}
                        onClick={() => handleStatusChange(idx, 'fail')}
                      >
                        {uiText.inspection.statusFail}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="f-label" htmlFor="ec-inspection-notes">
              {uiText.inspection.notesLabel}
            </label>
            <textarea
              id="ec-inspection-notes"
              className="f-input f-textarea u-inset"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={uiText.inspection.notesPlaceholder}
            />
          </div>

          <SignaturePad
            key={sigResetKey}
            onChange={setSignaturePng}
            onClear={() => showToast(uiText.inspection.toast.signatureCleared)}
          />

          <div className="inspection-form-footer">
            <button
              type="button"
              className="btn-primary w-full"
              onClick={handlePrint}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              <span>{renderBidiText(uiText.inspection.printButton)}</span>
            </button>
          </div>
        </div>

        {/* Left Column (in RTL): Live Printable #a4-sheet */}
        <div ref={previewSectionRef} className="a4-preview-column">
          <div className="mobile-preview-bar no-print">
            <button
              type="button"
              className="btn-neu mobile-preview-btn"
              onClick={scrollToForm}
            >
              {uiText.inspection.backToForm}
            </button>
          </div>

          <A4SheetPreview
            template={activeTemplate}
            techName={techName}
            techId={techId}
            notes={notes}
            inspectionTimestamp={inspectionTimestamp}
            statuses={currentStatuses}
            signaturePng={signaturePng}
          />
        </div>
      </div>

      <Toast message={toast.message} visible={toast.visible} onHide={hideToast} />
    </div>
  );
}
