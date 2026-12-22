import { useEffect, useRef } from 'react';
import {
  ArrowRight,
  CircleCheck,
  FileClock,
  MessageSquarePlus,
  Printer,
  Save,
  Search,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { InspectionsSnapshot } from '../types/viewsBridge';

export interface InspectionsViewProps {
  snapshot: InspectionsSnapshot;
  onBack: () => void;
  onOpenRecords: () => void;
  onSearchChange: (q: string) => void;
  onFreqChange: (freq: string) => void;
  onOpenForm: (formId: string) => void;
  onToggleCheck: (idx: number) => void;
  onAddItemNote: (itemNum: number) => void;
  onNotesChange: (notes: string) => void;
  onSign: (dataUrl: string) => void;
  onClearSignature: () => void;
  onExpandSignature: () => void;
  onSaveForm: () => void;
  onPrintForm: () => void;
}

function InlineSignaturePad({
  sig,
  writable,
  onSign,
}: {
  sig: string;
  writable: boolean;
  onSign: (dataUrl: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const hasInkRef = useRef(Boolean(sig));
  const onSignRef = useRef(onSign);
  useEffect(() => {
    onSignRef.current = onSign;
  }, [onSign]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    let drawing = false;
    let lastPoint = { x: 0, y: 0 };
    let logicalWidth = 0;
    let logicalHeight = 0;

    const setHintVisible = (visible: boolean) => {
      if (hintRef.current) hintRef.current.style.display = visible ? 'flex' : 'none';
    };

    const drawSig = (dataUrl: string, w: number, h: number) => {
      if (!dataUrl || w <= 0 || h <= 0) {
        hasInkRef.current = false;
        setHintVisible(true);
        return;
      }
      const img = new Image();
      img.onload = () => {
        if (disposed) return;
        const fit = Math.min(w / img.width, h / img.height);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, (w - img.width * fit) / 2, 0, img.width * fit, img.height * fit);
        hasInkRef.current = true;
        setHintVisible(false);
      };
      img.src = dataUrl;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      const dpr = Math.max(window.devicePixelRatio || 1, 1);
      logicalWidth = rect.width;
      logicalHeight = Math.max(132, rect.height);
      canvas.width = Math.round(logicalWidth * dpr);
      canvas.height = Math.round(logicalHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const tokens = getComputedStyle(canvas);
      ctx.lineWidth = Number(tokens.getPropertyValue('--signature-width'));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = tokens.getPropertyValue('--signature-ink').trim();
      drawSig(sig, logicalWidth, logicalHeight);
    };

    const rafId = requestAnimationFrame(resize);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const getPos = (e: MouseEvent | TouchEvent) => {
      const r = canvas.getBoundingClientRect();
      const pt = 'touches' in e ? e.touches[0] : e;
      return {
        x: (pt.clientX - r.left) * (logicalWidth / Math.max(r.width, 1)),
        y: (pt.clientY - r.top) * (logicalHeight / Math.max(r.height, 1)),
      };
    };

    const start = (e: MouseEvent | TouchEvent) => {
      if (!writable) return;
      e.preventDefault();
      drawing = true;
      lastPoint = getPos(e);
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
    };

    const move = (e: MouseEvent | TouchEvent) => {
      if (!drawing || !writable) return;
      e.preventDefault();
      const p = getPos(e);
      if (p.x === lastPoint.x && p.y === lastPoint.y) return;
      lastPoint = p;
      hasInkRef.current = true;
      setHintVisible(false);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };

    const end = () => {
      if (!drawing) return;
      drawing = false;
      if (hasInkRef.current) {
        onSignRef.current(canvas.toDataURL('image/png'));
      }
    };

    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', move);
    canvas.addEventListener('mouseup', end);
    canvas.addEventListener('mouseleave', end);
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    canvas.addEventListener('touchend', end);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      canvas.removeEventListener('mousedown', start);
      canvas.removeEventListener('mousemove', move);
      canvas.removeEventListener('mouseup', end);
      canvas.removeEventListener('mouseleave', end);
      canvas.removeEventListener('touchstart', start);
      canvas.removeEventListener('touchmove', move);
      canvas.removeEventListener('touchend', end);
    };
  }, [sig, writable]);

  return (
    <div className="sig-wrap">
      <canvas
        ref={canvasRef}
        className="sig-canvas touch-none"
        id="insp-sig-canvas"
        style={{ pointerEvents: writable ? 'auto' : 'none' }}
      />
      <div ref={hintRef} className="sig-hint">
        חתום כאן באצבע או בעכבר
      </div>
    </div>
  );
}

const FREQ_CHIPS = [
  { key: 'all', label: 'הכל (15)', cls: '' },
  { key: 'חודשי', label: 'חודשי', cls: 'f-m' },
  { key: 'רבעוני', label: 'רבעוני', cls: 'f-q' },
  { key: 'שנתי', label: 'שנתי', cls: 'f-y' },
];

export function InspectionsView({
  snapshot,
  onBack,
  onOpenRecords,
  onSearchChange,
  onFreqChange,
  onOpenForm,
  onToggleCheck,
  onAddItemNote,
  onNotesChange,
  onSign,
  onClearSignature,
  onExpandSignature,
  onSaveForm,
  onPrintForm,
}: InspectionsViewProps) {
  const execStageRef = useRef<HTMLDivElement | null>(null);
  const notesRef = useRef<HTMLTextAreaElement | null>(null);

  const isExec = snapshot.stage === 'exec' && Boolean(snapshot.exec);
  const exec = snapshot.exec;

  const handleNextUnchecked = () => {
    const root = execStageRef.current;
    if (!root) return;
    const nextEl =
      root.querySelector('.check-item:not(.done)') || root.querySelector('#insp-sig-canvas');
    nextEl?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  return (
    <>
      <div className="insp-sticky-header">
        <div className="view-header no-end">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="circle-btn min-h-11 min-w-11"
            aria-label="חזור"
            onClick={onBack}
          >
            <ArrowRight className="size-[var(--icon-md)]" aria-hidden="true" />
          </Button>
          <h1 id="insp-header-title">{snapshot.headerTitle}</h1>
          <span />
        </div>
        <div className="insp-status-summary" id="insp-status-summary">
          {snapshot.statusSummary}
        </div>
        {isExec && exec && (
          <>
            <div className="insp-progress-track" id="insp-progress-track">
              <div
                className="insp-progress-fill"
                id="insp-progress-fill"
                style={{ width: `${exec.progressPct}%` }}
              />
            </div>
            <div className="draft-bar" id="insp-draft-bar">
              <span id="draft-state" role="status">
                {exec.draftStatusText}
              </span>
              {exec.writable && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="action-chip-btn max-md:min-h-11"
                  id="btn-next-unchecked"
                  onClick={handleNextUnchecked}
                >
                  לסעיף הבא ↓
                </Button>
              )}
            </div>
          </>
        )}
      </div>

      {!isExec && (
        <div id="insp-list-stage">
          <Button
            type="button"
            variant="outline"
            className="action-chip-btn full-width min-h-11 gap-2"
            id="btn-open-records"
            onClick={onOpenRecords}
          >
            <FileClock className="size-4" aria-hidden="true" />
            <span>היסטוריית טפסים חתומים</span>
          </Button>

          <div className="search-bar">
            <Search className="size-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
            <Input
              type="text"
              id="insp-search-input"
              value={snapshot.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="חיפוש טופס ביקורת..."
              aria-label="חיפוש טופס ביקורת"
              className="h-auto border-0 bg-transparent px-0 py-0 text-base shadow-none focus-visible:ring-0 md:text-sm"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn('search-clear-btn min-h-11 min-w-11 md:min-h-9 md:min-w-9', snapshot.search.trim() && 'visible')}
              id="insp-search-clear"
              aria-label="נקה חיפוש"
              onClick={() => onSearchChange('')}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="insp-freq-strip" id="insp-freq-strip">
            {FREQ_CHIPS.map((chip) => {
              const active = snapshot.freqFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  data-ifreq={chip.key}
                  className={cn(
                    'insp-filter-chip max-md:min-h-11',
                    chip.cls,
                    active && 'active',
                  )}
                  onClick={() => onFreqChange(chip.key)}
                >
                  {chip.key === 'all' ? (
                    <>
                      הכל (<span dir="ltr">{snapshot.totalForms}</span>)
                    </>
                  ) : (
                    chip.label
                  )}
                </button>
              );
            })}
          </div>

          <div id="insp-forms-wrap">
            {!snapshot.rows.length ? (
              <div className="empty-state">
                לא נמצאו טפסי ביקורת עבור &quot;{snapshot.search}&quot;
              </div>
            ) : (
              <Card className="insp-list-card gap-0 overflow-hidden p-0">
                {snapshot.rows.map((f, idx) => (
                  <div key={f.id}>
                    {idx > 0 && <Separator />}
                    <button
                      type="button"
                      className="insp-row max-md:min-h-11"
                      data-open-insp={f.id}
                      onClick={() => onOpenForm(f.id)}
                    >
                      <span className="insp-row-title">{f.title}</span>
                      <span className="insp-row-meta">
                        {f.hasDraft && (
                          <Badge variant="outline" className="pill pill-neutral">
                            טיוטה
                          </Badge>
                        )}
                        <Badge
                          variant="outline"
                          className={cn('insp-freq-outline', f.freqClass)}
                        >
                          {f.freq}
                        </Badge>
                        <span
                          className={cn('insp-done-dot', f.isSigned && 'signed')}
                          title={f.isSigned ? 'בוצע ונשמר במכשיר' : 'ממתין לביצוע'}
                        />
                      </span>
                    </button>
                  </div>
                ))}
              </Card>
            )}
          </div>
        </div>
      )}

      {isExec && exec && (
        <div id="insp-exec-stage" ref={execStageRef}>
          {exec.savedRec && (
            <div className="insp-signed-banner">
              <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
              <span>
                עותק קודם נשמר במכשיר ע״י {exec.savedRec.tech} (
                <span dir="ltr">{exec.savedRec.date}</span>)
              </span>
            </div>
          )}

          <Card className="insp-exec-card block">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="text-[length:var(--type-15px)] font-extrabold text-[var(--text)]">{exec.title}</div>
              <Badge variant="outline" className={cn('insp-freq-outline', exec.freqClass)}>
                {exec.freq}
              </Badge>
            </div>

            {exec.params.length > 0 && (
              <div className="insp-params-box">
                <strong>דגשי בדיקה משותפים</strong>
                {exec.params.join(' · ')}
              </div>
            )}

            <div className="checklist-grid" id="insp-checklist-items">
              {exec.items.map((item, idx) => {
                const checked = Boolean(exec.checked[idx]);
                return (
                  <div key={`${exec.formId}-${idx}`} className="check-row-wrap">
                    <div
                      className={cn('check-item max-md:min-h-11', checked && 'done')}
                      data-ichk={idx}
                      tabIndex={exec.writable ? 0 : -1}
                      role="checkbox"
                      aria-checked={checked}
                      aria-disabled={!exec.writable ? 'true' : undefined}
                      onClick={() => {
                        if (exec.writable) onToggleCheck(idx);
                      }}
                      onKeyDown={(e) => {
                        if (exec.writable && (e.key === ' ' || e.key === 'Enter')) {
                          e.preventDefault();
                          onToggleCheck(idx);
                        }
                      }}
                    >
                      <span className="check-box">{checked ? '✓' : ''}</span>
                      <span>{item}</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={!exec.writable}
                      className="item-note-btn min-h-11 min-w-11 shrink-0"
                      data-item-note={idx + 1}
                      aria-label={`הוסף הערה לסעיף ${idx + 1}`}
                      onClick={() => {
                        onAddItemNote(idx + 1);
                        requestAnimationFrame(() => {
                          notesRef.current?.focus();
                          notesRef.current?.scrollIntoView({
                            block: 'center',
                            behavior: 'smooth',
                          });
                        });
                      }}
                    >
                      <MessageSquarePlus className="size-[var(--icon-md)]" aria-hidden="true" />
                    </Button>
                  </div>
                );
              })}
            </div>

            <div className="mt-3.5">
              <div className="sheet-block-title">
                <label htmlFor="insp-notes-input">הערות טכנאי</label>
              </div>
              <Textarea
                ref={notesRef}
                className="insp-notes-area text-base md:text-sm"
                id="insp-notes-input"
                disabled={!exec.writable}
                value={exec.notes}
                onChange={(e) => onNotesChange(e.target.value)}
                placeholder="פירוט חריגים, תיקונים או דגשים..."
              />
            </div>

            <div className="mt-3.5">
              <div className="sheet-block-title">
                <span>חתימת טכנאי</span>
                <span className="sig-header-actions">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!exec.writable}
                    className="action-chip-btn max-md:min-h-11"
                    id="sig-expand-btn"
                    onClick={onExpandSignature}
                  >
                    הגדלה
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!exec.writable}
                    className="text-link-btn max-md:min-h-11"
                    id="sig-clear-btn"
                    onClick={onClearSignature}
                  >
                    נקה חתימה
                  </Button>
                </span>
              </div>
              <InlineSignaturePad sig={exec.sig} writable={exec.writable} onSign={onSign} />
              <div className="sig-footer-meta">
                <span>
                  טכנאי: <strong>{exec.activeTech}</strong>
                </span>
                <span className="ltr">{exec.todayStr}</span>
              </div>
            </div>

            <div className="insp-actions-bar">
              <Button
                type="button"
                disabled={!exec.writable}
                className="insp-save-btn min-h-11 gap-2"
                id="insp-save-btn"
                onClick={onSaveForm}
              >
                <Save className="size-[var(--icon-md)]" aria-hidden="true" />
                <span>חתימה ושמירה</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!exec.writable}
                className="insp-print-btn min-h-11 gap-2"
                id="insp-print-btn"
                onClick={onPrintForm}
              >
                <Printer className="size-4" aria-hidden="true" />
                <span>הדפסה</span>
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
