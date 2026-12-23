import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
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
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { InspectionsListRow, InspectionsSnapshot } from '../types/viewsBridge';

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
  { key: 'all', label: 'הכל' },
  { key: 'חודשי', label: 'חודשי', dot: 'var(--freq-m)' },
  { key: 'רבעוני', label: 'רבעוני', dot: 'var(--freq-q)' },
  { key: 'שנתי', label: 'שנתי', dot: 'var(--freq-y)' },
];

type GroupSortMode = 'status' | 'category' | 'freq';

const FREQ_ORDER: Record<string, number> = { m: 0, q: 1, y: 2, x: 3 };

function freqDotColor(freqKey?: string, freq?: string): string {
  if (freqKey === 'm' || freq?.includes('חודשי')) return 'var(--freq-m)';
  if (freqKey === 'q' || freq?.includes('רבעוני') || freq?.includes('תלת')) return 'var(--freq-q)';
  if (freqKey === 'x' || freq?.includes('חיצוני') || freq?.includes('מוסמך')) return 'var(--freq-x)';
  return 'var(--freq-y)';
}

function MonochromeFreqPill({ row }: { row: InspectionsListRow }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-[var(--eh-text)] dark:border-white/[0.08]">
      <span
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: freqDotColor(row.freqKey, row.freq) }}
        aria-hidden="true"
      />
      {row.freq}
    </span>
  );
}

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
  const [mobileTab, setMobileTab] = useState<'pending' | 'all'>('pending');
  const [groupMode, setGroupMode] = useState<GroupSortMode>('status');

  const isExec = snapshot.stage === 'exec' && Boolean(snapshot.exec);
  const exec = snapshot.exec;

  const pendingRows = useMemo(() => {
    const duePending = snapshot.rows.filter((r) => (r.isDueNow ?? true) && !r.isSigned);
    return [...duePending].sort((a, b) => {
      if (a.hasDraft !== b.hasDraft) return a.hasDraft ? -1 : 1;
      const fa = FREQ_ORDER[a.freqKey ?? 'y'] ?? 2;
      const fb = FREQ_ORDER[b.freqKey ?? 'y'] ?? 2;
      return fa - fb || a.title.localeCompare(b.title, 'he');
    });
  }, [snapshot.rows]);

  const sortedDesktopRows = useMemo(() => {
    const list = [...snapshot.rows];
    if (groupMode === 'status') {
      return list.sort((a, b) => {
        if (a.isSigned !== b.isSigned) return a.isSigned ? 1 : -1;
        if (a.hasDraft !== b.hasDraft) return a.hasDraft ? -1 : 1;
        return a.title.localeCompare(b.title, 'he');
      });
    }
    if (groupMode === 'category') {
      return list.sort((a, b) => {
        const ca = a.category || 'כללי';
        const cb = b.category || 'כללי';
        const cmp = ca.localeCompare(cb, 'he');
        if (cmp !== 0) return cmp;
        if (a.isSigned !== b.isSigned) return a.isSigned ? 1 : -1;
        return a.title.localeCompare(b.title, 'he');
      });
    }
    return list.sort((a, b) => {
      const fa = FREQ_ORDER[a.freqKey ?? 'y'] ?? 2;
      const fb = FREQ_ORDER[b.freqKey ?? 'y'] ?? 2;
      if (fa !== fb) return fa - fb;
      if (a.isSigned !== b.isSigned) return a.isSigned ? 1 : -1;
      return a.title.localeCompare(b.title, 'he');
    });
  }, [snapshot.rows, groupMode]);

  const handleNextUnchecked = () => {
    const root = execStageRef.current;
    if (!root) return;
    const nextEl =
      root.querySelector('.check-item:not(.done)') || root.querySelector('#insp-sig-canvas');
    nextEl?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  return (
    <div className="flex w-full flex-col gap-5" dir="rtl">
      <div className={cn('insp-sticky-header', !isExec && 'insp-list-mode')}>
        <div className="view-header no-end">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn(
              'circle-btn insp-back-btn min-h-11 min-w-11',
              !isExec && 'min-[769px]:hidden',
            )}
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
        <div className="flex w-full flex-col gap-5">
          {/* Toolbar: Recessed Search + Controls */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex h-12 w-full items-center gap-2.5 rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-4 shadow-[var(--elev-inset)] md:max-w-md md:flex-1 dark:border-white/[0.06]">
              <Search className="size-4 shrink-0 text-[var(--eh-text-muted)]" aria-hidden="true" />
              <Input
                id="insp-search-input"
                value={snapshot.search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="חיפוש טופס ביקורת..."
                aria-label="חיפוש טופס ביקורת"
                className="h-auto min-w-0 flex-1 border-0 bg-transparent p-0 text-base shadow-none focus-visible:ring-0 md:text-sm dark:bg-transparent"
              />
              {snapshot.search && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  id="insp-search-clear"
                  aria-label="נקה חיפוש"
                  onClick={() => onSearchChange('')}
                  className="size-8 shrink-0 rounded-full text-[var(--eh-text-muted)]"
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Desktop Smart Sort / Group Segmented Control */}
              <div
                className="hidden items-center gap-1 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] p-1 shadow-[var(--elev-inset-sm)] md:inline-flex dark:border-white/[0.06]"
                role="group"
                aria-label="מיון וקיבוץ טבלה"
              >
                {([
                  ['status', 'סטטוס'],
                  ['category', 'קטגוריה'],
                  ['freq', 'תדירות'],
                ] as const).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setGroupMode(mode)}
                    className={cn(
                      'rounded-full px-3.5 py-1.5 text-xs font-medium transition-all',
                      groupMode === mode
                        ? 'bg-[var(--eh-surface)] text-[var(--accent-text)] shadow-[var(--elev-raised-sm)]'
                        : 'text-[var(--eh-text-muted)] hover:text-[var(--eh-text)]',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                className="min-h-11 gap-2 rounded-[14px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-4 text-sm font-medium shadow-[var(--elev-raised-sm)] hover:border-[var(--eh-led-hairline)] hover:text-[var(--accent-text)] dark:border-white/[0.07]"
                id="btn-open-records"
                onClick={onOpenRecords}
              >
                <FileClock className="size-4" aria-hidden="true" />
                <span>היסטוריית טפסים חתומים</span>
              </Button>
            </div>
          </div>

          {/* Frequency Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {FREQ_CHIPS.map((chip) => {
              const active = snapshot.freqFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  data-ifreq={chip.key}
                  onClick={() => onFreqChange(chip.key)}
                  className={cn(
                    'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-all',
                    active
                      ? 'border-[var(--eh-led-hairline)] bg-[var(--eh-surface)] text-[var(--accent-text)] shadow-[var(--led-glow-active)]'
                      : 'border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] text-[var(--eh-text-muted)] shadow-[var(--elev-inset-sm)] hover:text-[var(--eh-text)]',
                  )}
                >
                  {chip.dot && (
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: chip.dot }}
                      aria-hidden="true"
                    />
                  )}
                  {chip.key === 'all' ? (
                    <>
                      הכל (<span className="num-mono" dir="ltr">{snapshot.totalForms}</span>)
                    </>
                  ) : (
                    chip.label
                  )}
                </button>
              );
            })}
          </div>

          {/* ===== MOBILE FIELD VIEW (< md): "לביצוע עכשיו" vs "כל הטפסים" ===== */}
          <div className="flex flex-col gap-4 md:hidden">
            <div className="grid grid-cols-2 gap-1 rounded-[16px] border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] p-1 shadow-[var(--elev-inset-sm)] dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => setMobileTab('pending')}
                className={cn(
                  'min-h-11 rounded-[12px] text-sm font-semibold transition-all',
                  mobileTab === 'pending'
                    ? 'bg-[var(--eh-surface)] text-[var(--accent-text)] shadow-[var(--elev-raised-sm)]'
                    : 'text-[var(--eh-text-muted)]',
                )}
              >
                לביצוע עכשיו (<span className="num-mono" dir="ltr">{pendingRows.length}</span>)
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('all')}
                className={cn(
                  'min-h-11 rounded-[12px] text-sm font-semibold transition-all',
                  mobileTab === 'all'
                    ? 'bg-[var(--eh-surface)] text-[var(--accent-text)] shadow-[var(--elev-raised-sm)]'
                    : 'text-[var(--eh-text-muted)]',
                )}
              >
                כל הטפסים (<span className="num-mono" dir="ltr">{snapshot.rows.length}</span>)
              </button>
            </div>

            {(mobileTab === 'pending' ? pendingRows : snapshot.rows).length === 0 ? (
              <div className="rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-5 py-10 text-center text-sm text-[var(--eh-text-muted)] shadow-[var(--elev-raised)] dark:border-white/[0.07]">
                {mobileTab === 'pending'
                  ? 'כל הביקורות התקופתיות להיום הושלמו'
                  : `לא נמצאו טפסי ביקורת עבור "${snapshot.search}"`}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {(mobileTab === 'pending' ? pendingRows : snapshot.rows).map((f) => (
                  <div
                    key={f.id}
                    className="flex flex-col gap-3 rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] p-4 shadow-[var(--elev-raised)] dark:border-white/[0.07]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="m-0 text-base font-semibold text-[var(--eh-text)]">
                          {f.title}
                        </h3>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <MonochromeFreqPill row={f} />
                          {f.hasDraft && (
                            <Badge variant="outline" className="rounded-full text-[11px]">
                              טיוטה פתוחה
                            </Badge>
                          )}
                          {f.isSigned && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--freq-m)]">
                              <CircleCheck className="size-3.5" aria-hidden="true" />
                              בוצע
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenForm(f.id)}
                      className={cn(
                        'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[14px] text-sm font-semibold transition-all active:scale-[0.98]',
                        f.isSigned
                          ? 'border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] text-[var(--eh-text)]'
                          : 'text-white shadow-[var(--led-glow-active)]',
                      )}
                      style={
                        f.isSigned ? undefined : { background: 'var(--accent-grad)' }
                      }
                    >
                      <span>{f.isSigned ? 'צפה בטופס' : 'התחל ביקורת'}</span>
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ===== DESKTOP FULL-WIDTH SMART CONTROL TABLE (md:) ===== */}
          <section className="hidden overflow-hidden rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] shadow-[var(--elev-raised)] md:block dark:border-white/[0.07]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-start text-sm">
                <thead>
                  <tr className="border-b border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] text-xs font-semibold text-[var(--eh-text-muted)] dark:border-white/[0.07]">
                    <th className="px-5 py-3.5 text-start">שם הטופס</th>
                    <th className="px-4 py-3.5 text-start">קטגוריה</th>
                    <th className="px-4 py-3.5 text-start">תדירות</th>
                    <th className="px-4 py-3.5 text-start">סטטוס החודש</th>
                    <th className="px-4 py-3.5 text-start">ביקורת אחרונה</th>
                    <th className="px-5 py-3.5 text-end">פעולה</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--eh-hairline)] dark:divide-white/[0.06]">
                  {sortedDesktopRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-sm text-[var(--eh-text-muted)]"
                      >
                        לא נמצאו טפסי ביקורת עבור &quot;{snapshot.search}&quot;
                      </td>
                    </tr>
                  ) : (
                    sortedDesktopRows.map((f) => (
                      <tr
                        key={f.id}
                        className="transition-colors hover:bg-[var(--eh-surface-hover)]"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className="font-semibold text-[var(--eh-text)]">{f.title}</span>
                            {f.hasDraft && (
                              <Badge
                                variant="outline"
                                className="rounded-full border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] text-[11px] font-medium text-[var(--eh-text-muted)]"
                              >
                                טיוטה
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-2.5 py-0.5 text-xs font-medium text-[var(--eh-text)] dark:border-white/[0.07]">
                            {f.category || 'כללי'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <MonochromeFreqPill row={f} />
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--eh-text)] dark:border-white/[0.08]">
                            <span
                              className="size-2 rounded-full"
                              style={{
                                backgroundColor: f.isSigned
                                  ? 'var(--freq-m)'
                                  : 'var(--freq-q)',
                              }}
                              aria-hidden="true"
                            />
                            {f.isSigned ? 'בוצע' : 'ממתין'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className="num-mono text-xs text-[var(--eh-text-muted)]"
                            dir="ltr"
                          >
                            {f.lastSignedDate || '—'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-end">
                          <button
                            type="button"
                            onClick={() => onOpenForm(f.id)}
                            className={cn(
                              'inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-all active:scale-95',
                              f.isSigned
                                ? 'border border-[var(--eh-hairline)] bg-[var(--eh-surface)] text-[var(--eh-text)] shadow-[var(--elev-raised-sm)] hover:border-[var(--eh-led-hairline)] hover:text-[var(--accent-text)] dark:border-white/[0.08]'
                                : 'text-white shadow-[var(--led-glow-active)]',
                            )}
                            style={
                              f.isSigned ? undefined : { background: 'var(--accent-grad)' }
                            }
                          >
                            <span>{f.isSigned ? 'צפה' : 'התחל ביקורת'}</span>
                            <ChevronLeft className="size-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {isExec && exec && (
        <div id="insp-exec-stage" ref={execStageRef}>
          {exec.savedRec && (
            <div className="insp-signed-banner">
              <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
              <span>
                עותק קודם נשמר במכשיר ע״י {exec.savedRec.tech} (
                <span className="num-mono" dir="ltr">{exec.savedRec.date}</span>)
              </span>
            </div>
          )}

          <Card className="insp-exec-card block">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="text-[length:var(--type-15px)] font-extrabold text-[var(--text)]">
                {exec.title}
              </div>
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
                <span className="num-mono ltr" dir="ltr">
                  {exec.todayStr}
                </span>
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
    </div>
  );
}
