import uiText from '../../content/ui.he.json';
import type { ChecklistTemplate } from '../../domain/types';
import { renderBidiText } from '../../shared/renderBidiText';

export type CheckStatus = 'pass' | 'fail';

export interface A4SheetPreviewProps {
  template: ChecklistTemplate;
  techName: string;
  techId: string;
  notes: string;
  inspectionTimestamp: string;
  statuses: Record<number, CheckStatus>;
  signaturePng: string | null;
}

export function A4SheetPreview({
  template,
  techName,
  techId,
  notes,
  inspectionTimestamp,
  statuses,
  signaturePng,
}: A4SheetPreviewProps) {
  return (
    <div className="a4-wrapper u-inset">
      <div className="a4-preview-meta no-print">
        <span className="a4-preview-spec font-mono tabular ltr-val" dir="ltr">
          {uiText.inspection.previewMetaLabel}
        </span>
        <span className="a4-live-sync">
          <span className="dot-mint" aria-hidden="true" />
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
              {template.formCode}
            </span>
          </div>
        </header>

        <div className="a4-meta-grid">
          <div className="a4-meta-cell">
            <span className="a4-meta-label">
              {uiText.inspection.sheet.equipmentLabel}
            </span>
            <span className="a4-meta-val">{renderBidiText(template.title)}</span>
          </div>
          <div className="a4-meta-cell">
            <span className="a4-meta-label">
              {uiText.inspection.sheet.locationLabel}
            </span>
            <span className="a4-meta-val">{renderBidiText(template.location)}</span>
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
            {template.items.map((itemText, idx) => {
              const status = statuses[idx];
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
                <tr key={`sheet-${template.id}-${idx}`}>
                  <td className="a4-col-idx font-mono tabular ltr-val" dir="ltr">{idx + 1}</td>
                  <td>{renderBidiText(itemText)}</td>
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
            {notes.trim() ? renderBidiText(notes.trim()) : uiText.inspection.sheet.noNotes}
          </p>
        </div>

        <footer className="a4-signature-box">
          <div className="a4-signature-meta">
            <div className="a4-meta-label">
              {uiText.inspection.sheet.signatureHeading}
            </div>
            <div className="a4-meta-val">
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
  );
}
