import React, { useCallback, useRef, useState } from 'react';
import { useDialogPanel } from './useDialogPanel';
import { CheckCircle2, ClipboardCheck, Eraser, Printer, X } from 'lucide-react';
import { validateInspectionSubmission } from '../domain/inspectionRules';
import { canPerformInspection, canSelectOtherPerformer } from '../domain/permissions';
import { useMechanix } from '../store/MechanixContext';
import type { ActiveInspectionSession } from '../store/MechanixContext';
import type { Equipment, InspectionChecklistAnswer, InspectionTemplate } from '../types/domain';

const DEFAULT_FALLBACK_ITEMS = [
  'בדיקה חזותית ושלמות המכשיר',
  'בדיקת הזנות חשמל, מים וקיטור',
  'בדיקת אמצעי בטיחות והתראות',
  'בדיקת מחזור עבודה מלא',
];

interface InnerProps {
  session: ActiveInspectionSession;
  eq: Equipment;
  tpl: InspectionTemplate | undefined;
}

const InspectionModalInner: React.FC<InnerProps> = ({ session, eq, tpl }) => {
  const {
    closeInspection,
    currentUser,
    users,
    todayIso,
    signAndArchiveInspection,
  } = useMechanix();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const initialItems = tpl?.items || DEFAULT_FALLBACK_ITEMS;
  const [performedBy, setPerformedBy] = useState(currentUser.user_id);
  const [answers, setAnswers] = useState<InspectionChecklistAnswer[]>(() =>
    initialItems.map((item) => ({ item, status: 'pending' }))
  );
  const [notes, setNotes] = useState('');
  const [hasSigned, setHasSigned] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const canSign = canPerformInspection(currentUser.role);
  const canPickOther = canSelectOtherPerformer(currentUser.role);
  const effectivePerformer = canPickOther ? performedBy : currentUser.user_id;
  const isScheduled = Boolean(session.sched_id);
  const mandatorySet = new Set<number>([
    ...(tpl?.mandatory_item_indices ?? []),
    ...(tpl?.critical_item_indices ?? []),
  ]);

  const isDirty =
    hasSigned ||
    notes.trim().length > 0 ||
    answers.some((a) => a.status !== 'pending' || Boolean(a.note?.trim()));

  const requestClose = useCallback(() => {
    if (isDirty) {
      const confirmed = window.confirm('קיימים נתונים שלא נשמרו בטופס הביקורת. לצאת ללא שמירה?');
      if (!confirmed) return;
    }
    closeInspection();
  }, [isDirty, closeInspection]);

  const panelRef = useDialogPanel<HTMLDivElement>(true, requestClose);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * e.currentTarget.width) / rect.width,
      y: ((e.clientY - rect.top) * e.currentTarget.height) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#007FFF';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasSigned(true);
    setErrorMsg('');
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  const setItemStatus = (idx: number, status: 'ok' | 'issue' | 'na') => {
    setAnswers((prev) => prev.map((a, i) => (i === idx ? { ...a, status } : a)));
    setErrorMsg('');
  };

  const setItemNote = (idx: number, note: string) => {
    setAnswers((prev) => prev.map((a, i) => (i === idx ? { ...a, note } : a)));
    setErrorMsg('');
  };

  const handleSubmit = () => {
    if (!canSign) {
      setErrorMsg('אין הרשאה לחתום ולתייק ביקורות בתפקיד הנוכחי.');
      return;
    }
    const validation = validateInspectionSubmission(answers, tpl, hasSigned);
    if (!validation.valid) {
      setErrorMsg(validation.error || 'טופס הביקורת אינו תקין.');
      return;
    }

    const sigUrl = canvasRef.current?.toDataURL('image/png') || '';
    const res = signAndArchiveInspection({
      sched_id: session.sched_id,
      eq_id: eq.eq_id,
      template_id: session.template_id,
      title: session.title,
      performed_by: effectivePerformer,
      inspection_kind: session.inspection_kind ?? (isScheduled ? 'scheduled' : 'ad_hoc'),
      results: answers,
      notes,
      signature_data_url: sigUrl,
    });

    if (!res.ok) {
      setErrorMsg(res.error);
    }
  };

  return (
    <div className="overlay-center printable-modal-root" onClick={requestClose}>
      <div
        ref={panelRef}
        className="modal-panel inspection-panel"
        role="dialog"
        aria-modal="true"
        aria-label={`טופס ביקורת: ${session.title}`}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Print-only A4 Institutional Banner */}
        <div className="print-only print-doc-banner">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0f172a', paddingBottom: 8, marginBottom: 10 }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>המרכז הרפואי ברזילי · מחלקת אחזקה אלקטרו-מכנית</div>
              <div style={{ fontSize: '0.8rem', color: '#334155' }}>MECHANIX · טופס ביקורת ותחזוקה מונעת (A4)</div>
            </div>
            <div className="mono" style={{ fontSize: '0.8rem', textAlign: 'left' }}>
              <div>{eq.eq_id}</div>
              <div>{todayIso}</div>
            </div>
          </div>
        </div>
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <ClipboardCheck size={18} color="var(--led-start)" />
              <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{session.title}</h2>
              <span className="pill" style={{ fontSize: '0.72rem' }}>
                <span className={`dot ${isScheduled ? 'dot-info' : 'dot-warn'}`} />
                {isScheduled ? 'ביקורת מתוזמנת' : 'ביקורת יזומה'}
              </span>
              {tpl?.mode && (
                <span className="pill" style={{ fontSize: '0.72rem' }}>
                  {tpl.mode === 'fleet_round' ? 'טופס סבב' : 'ציוד בודד'}
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3 }}>
              ציוד: <strong>{eq.name}</strong> (<span className="mono">{eq.eq_id}</span>) · תאריך:{' '}
              <span className="mono">{todayIso}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }} className="no-print">
            <button type="button" className="btn-tactile" onClick={() => window.print()} title="הדפס טופס A4" aria-label="הדפס טופס A4">
              <Printer size={16} />
            </button>
            <button className="btn-tactile" onClick={requestClose} aria-label="סגור">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal-body-scroll" style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Performer */}
          <div className="card-sm" style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>טכנאי מבצע (נשמר להיסטוריה בארכיון):</label>
            {canPickOther ? (
              <select
                className="input-recessed"
                aria-label="טכנאי מבצע" style={{ width: 220 }}
                value={performedBy}
                onChange={(e) => setPerformedBy(e.target.value)}
              >
                {users.map((u) => (
                  <option key={u.user_id} value={u.user_id}>
                    {u.name} ({u.title})
                  </option>
                ))}
              </select>
            ) : (
              <span className="pill">
                {currentUser.name} ({currentUser.title})
              </span>
            )}
          </div>

          {/* Checklist */}
          <div className="card-sm" style={{ padding: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 10, fontSize: '0.92rem' }}>
              סעיפי ביקורת ({answers.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {answers.map((ans, idx) => {
                const isMandatory = mandatorySet.has(idx);
                const showItemNote =
                  ans.status === 'issue' || (ans.status === 'na' && Boolean(tpl?.require_na_justification));
                return (
                  <div
                    key={idx}
                    className="recessed print-keep-together"
                    style={{
                      padding: '10px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ fontSize: '0.85rem', flex: 1, minWidth: 200 }}>
                        <span className="mono" style={{ color: 'var(--text-muted)', marginLeft: 6 }}>
                          {idx + 1}.
                        </span>
                        {ans.item}
                        {isMandatory && (
                          <span style={{ color: 'var(--status-err-text)', fontSize: '0.74rem', fontWeight: 700, marginRight: 6 }}>
                            (חובה)
                          </span>
                        )}
                      </div>
                      <div className="answer-options" role="group" aria-label={ans.item}>
                        {(
                          [
                            { k: 'ok', label: 'תקין', dot: 'dot-ok' },
                            { k: 'issue', label: 'ליקוי', dot: 'dot-err' },
                            { k: 'na', label: 'לא רלוונטי', dot: 'dot-info' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.k}
                            aria-pressed={ans.status === opt.k}
                            type="button"
                            onClick={() => setItemStatus(idx, opt.k)}
                            className="pill"
                            style={{
                              cursor: 'pointer',
                              borderColor: ans.status === opt.k ? 'var(--led-start)' : undefined,
                              fontWeight: ans.status === opt.k ? 700 : 400,
                            }}
                          >
                            <span className={`dot ${opt.dot}`} />
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {showItemNote && (
                      <>
                        <input
                          className="input-recessed no-print"
                          style={{ fontSize: '0.78rem', padding: '5px 9px' }}
                          placeholder={
                            ans.status === 'issue'
                              ? 'פירוט הליקוי (אופציונלי — יצורף למשימת הטיפול המתקן)...'
                              : 'נימוק לסימון לא רלוונטי (חובה לפי תבנית)...'
                          }
                          aria-label={(ans.status === 'issue' ? 'פירוט ליקוי' : 'נימוק לא רלוונטי') + ' — ' + ans.item}
                          value={ans.note || ''}
                          onChange={(e) => setItemNote(idx, e.target.value)}
                        />
                        <div className="print-only print-note">{ans.note || '____________________'}</div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: 6 }}>
              הערות טכנאי / ממצאים / חלקים שהוחלפו:
            </label>
            <textarea
              className="input-recessed no-print"
              aria-label="הערות טכנאי וממצאים"
              rows={2}
              placeholder="לדוגמה: בוצע ניקוי מסננים והחלפת אטם, לחץ קיטור תקין..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="print-only print-note">{notes}</div>
          </div>

          {/* Digital Signature Pad */}
          <div className="card-sm print-keep-together" style={{ padding: 14 }}>
            <div className="signature-heading">
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>חתימה דיגיטלית לאישור ותיוק בארכיון</span>
              <button type="button" className="btn-tactile no-print" onClick={clearSignature} style={{ padding: '5px 10px', fontSize: '0.78rem' }}>
                <Eraser size={14} />
                נקה חתימה
              </button>
            </div>
            <div className="recessed" style={{ padding: 6, overflow: 'hidden' }}>
              <canvas
                ref={canvasRef}
                aria-label="משטח חתימה"
                onPointerCancel={handlePointerUp}
                width={640}
                height={130}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                style={{
                  width: '100%',
                  height: 120,
                  touchAction: 'none',
                  cursor: 'crosshair',
                  display: 'block',
                }}
              />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 5 }}>
              חתום בעכבר או באצבע בתוך המסגרת. במקרה של ליקוי תיפתח משימת טיפול מתקן נפרדת; החזרת ציוד מושבת או בטיפול לכשירות מתבצעת בנפרד בכרטיס הציוד.
            </div>
            {errorMsg && (
              <div style={{ color: 'var(--status-err-text)', fontSize: '0.82rem', fontWeight: 600, marginTop: 6 }}>
                {errorMsg}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          className="no-print inspection-footer"
          style={{
            padding: '14px 20px',
            background: 'var(--surface)',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <button className="btn-tactile" onClick={requestClose}>
            ביטול
          </button>
          <button className="btn-led" onClick={handleSubmit} disabled={!canSign}>
            <CheckCircle2 size={17} />
            חתום ותייק בארכיון
          </button>
        </div>
      </div>
    </div>
  );
};

export const InspectionModal: React.FC = () => {
  const { activeInspection, getEquipmentById, getTemplateById } = useMechanix();

  if (!activeInspection) return null;
  const eq = getEquipmentById(activeInspection.eq_id);
  if (!eq) return null;
  const tpl = getTemplateById(activeInspection.template_id);

  const sessionKey = `${activeInspection.eq_id}::${activeInspection.template_id}::${activeInspection.sched_id ?? 'ad_hoc'}`;

  return <InspectionModalInner key={sessionKey} session={activeInspection} eq={eq} tpl={tpl} />;
};
