import { useCallback, useEffect, useRef, useState } from 'react';
import uiText from '../../content/ui.he.json';
import checklistsData from '../../data/checklists.json';
import type { ChecklistTemplate } from '../../domain/types';
import { SignaturePad } from '../../shared/SignaturePad';
import { Toast } from '../../shared/Toast';
import { useSlidingPill } from '../../shared/useSlidingPill';
import './InspectionPage.css';

type CheckStatus = 'pass' | 'fail';

const TEMPLATES = checklistsData as ChecklistTemplate[];
const LTR_TOKEN_RE = /(\d+(?:\.\d+)?\s*(?:BAR|°C|MM)|P1\/P2|PG85|FORM-[A-Z0-9-]+|#\d+)/g;

function renderWithLtrTokens(text: string) {
  const parts = text.split(LTR_TOKEN_RE);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="ltr-val tabular" dir="ltr">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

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
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    initialTemplateId || TEMPLATES[0]?.id || '',
  );

  useEffect(() => {
    if (initialTemplateId && TEMPLATES.some((tpl) => tpl.id === initialTemplateId)) {
      setSelectedTemplateId(initialTemplateId);
    }
  }, [initialTemplateId]);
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
  const [inspectionTimestamp] = useState<string>(() =>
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

  const scrollToPreview = () => {
    previewSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetForm = () => {
    setTechName('');
    setTechId('');
    setNotes('');
    setSignaturePng(null);
    setSigResetKey((prev) => prev + 1);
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
          <h1 className="inspection-title">{uiText.inspection.pageTitle}</h1>
          <p className="inspection-subtitle">{uiText.inspection.pageSubtitle}</p>
        </div>

        <div className="inspection-topbar-actions">
          <button
            type="button"
            className="btn-neu mobile-preview-btn"
            onClick={scrollToPreview}
          >
            {uiText.inspection.previewJump}
          </button>
        </div>
      </div>

      <div className="inspection-workspace">
        {/* Right Column (in RTL): Form & Signature */}
        <div ref={formSectionRef} className="u-card inspection-form-card no-print">
          <div className="form-card-header">
            <div className="form-card-heading">
              <div className="form-eyebrow">
                <span className="font-mono ltr-val">{uiText.inspection.formEyebrowNum}</span>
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
                    onClick={() => setSelectedTemplateId(tpl.id)}
                  >
                    {renderWithLtrTokens(displayLabel)}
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
            <span className="f-label">{uiText.inspection.checklistHeading}</span>
            <div className="checklist-items">
              {activeTemplate.items.map((itemText, idx) => {
                const status = currentStatuses[idx];
                return (
                  <div key={`${activeTemplate.id}-${idx}`} className="u-inset-sm checklist-row">
                    <div className="checklist-item-text">
                      <span className="checklist-item-idx font-mono ltr-val">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{renderWithLtrTokens(itemText)}</span>
                    </div>

                    <div className="state-toggle u-inset">
                      <button
                        type="button"
                        className={`state-btn ${status === 'pass' ? 'active-pass' : ''}`}
                        onClick={() => handleStatusChange(idx, 'pass')}
                      >
                        {uiText.inspection.statusPass}
                      </button>
                      <button
                        type="button"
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
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              <span>{uiText.inspection.printButton}</span>
            </button>
          </div>
        </div>

        {/* Left Column (in RTL): Live Printable #a4-sheet */}
        <div ref={previewSectionRef} className="a4-preview-column">
          <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn-neu mobile-preview-btn"
              onClick={scrollToForm}
            >
              {uiText.inspection.backToForm}
            </button>
          </div>

          <div className="a4-wrapper u-inset">
            <div className="a4-preview-meta no-print">
              <span className="a4-preview-spec font-mono tabular ltr-val" dir="ltr">
                {uiText.inspection.previewMetaLabel}
              </span>
              <span className="a4-live-sync">
                <span className="dot-mint" />
                <span>{uiText.inspection.liveSyncLabel}</span>
              </span>
            </div>

            <article id="a4-sheet">
            <header className="a4-header">
              <div>
                <div className="a4-org">{uiText.inspection.sheet.orgHeader}</div>
                <h2 className="a4-doc-title">{uiText.inspection.sheet.docTitle}</h2>
              </div>
              <div className="a4-code-box">
                <span className="a4-meta-label">
                  {uiText.inspection.sheet.formCodeLabel}
                </span>
                <span className="a4-code-val font-mono tabular ltr-val" dir="ltr">
                  {activeTemplate.formCode}
                </span>
              </div>
            </header>

            <div className="a4-meta-grid">
              <div className="a4-meta-cell">
                <span className="a4-meta-label">
                  {uiText.inspection.sheet.equipmentLabel}
                </span>
                <span className="a4-meta-val">{renderWithLtrTokens(activeTemplate.title)}</span>
              </div>
              <div className="a4-meta-cell">
                <span className="a4-meta-label">
                  {uiText.inspection.sheet.locationLabel}
                </span>
                <span className="a4-meta-val">{activeTemplate.location}</span>
              </div>
              <div className="a4-meta-cell">
                <span className="a4-meta-label">
                  {uiText.inspection.sheet.techNameLabel}
                </span>
                <span className="a4-meta-val">
                  {techName.trim() || uiText.inspection.sheet.missingValue}
                </span>
              </div>
              <div className="a4-meta-cell">
                <span className="a4-meta-label">
                  {uiText.inspection.sheet.techIdLabel}
                </span>
                <span className="a4-meta-val font-mono tabular ltr-val" dir="ltr">
                  {techId.trim() || uiText.inspection.sheet.missingValue}
                </span>
              </div>
              <div className="a4-meta-cell">
                <span className="a4-meta-label">
                  {uiText.inspection.sheet.dateTimeLabel}
                </span>
                <span className="a4-meta-val font-mono tabular ltr-val" dir="ltr">
                  {inspectionTimestamp}
                </span>
              </div>
            </div>

            <table className="a4-table">
              <thead>
                <tr>
                  <th className="a4-col-idx">{uiText.inspection.sheet.tableIndex}</th>
                  <th>{uiText.inspection.sheet.tableItem}</th>
                  <th className="a4-col-status">{uiText.inspection.sheet.tableResult}</th>
                </tr>
              </thead>
              <tbody>
                {activeTemplate.items.map((itemText, idx) => {
                  const status = currentStatuses[idx];
                  const statusLabel =
                    status === 'pass'
                      ? uiText.inspection.statusPass
                      : status === 'fail'
                        ? uiText.inspection.statusFail
                        : uiText.inspection.statusPending;
                  const statusClass =
                    status === 'pass'
                      ? 'a4-status-pass'
                      : status === 'fail'
                        ? 'a4-status-fail'
                        : '';

                  return (
                    <tr key={`sheet-${activeTemplate.id}-${idx}`}>
                      <td className="a4-col-idx font-mono tabular ltr-val" dir="ltr">{idx + 1}</td>
                      <td>{renderWithLtrTokens(itemText)}</td>
                      <td className={`a4-col-status ${statusClass}`}>{statusLabel}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="a4-notes-box">
              <span className="a4-meta-label">
                {uiText.inspection.sheet.notesHeading}
              </span>
              <p className="a4-notes-text">
                {notes.trim() || uiText.inspection.sheet.noNotes}
              </p>
            </div>

            <footer className="a4-signature-box">
              <div className="a4-signature-meta">
                <div className="a4-meta-label">
                  {uiText.inspection.sheet.signatureHeading}
                </div>
                <div className="a4-meta-val" style={{ marginTop: '4px' }}>
                  {techName.trim() || uiText.inspection.sheet.missingValue}
                </div>
              </div>

              <div className="a4-signature-frame">
                {signaturePng ? (
                  <img
                    src={signaturePng}
                    alt={uiText.inspection.sheet.signatureHeading}
                    className="a4-signature-img"
                  />
                ) : (
                  <span className="a4-unsigned">
                    {uiText.inspection.sheet.unsignedLabel}
                  </span>
                )}
              </div>
            </footer>
          </article>
          </div>
        </div>
      </div>

      <Toast message={toast.message} visible={toast.visible} onHide={hideToast} />
    </div>
  );
}
