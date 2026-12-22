import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import type { SheetActionCallbacks, SignatureSheetPayload } from '../../types/sheetBridge';

export function SignatureSheet({
  payload,
  actions,
}: {
  payload: SignatureSheetPayload;
  actions: SheetActionCallbacks;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hasInkRef = useRef(false);
  const loadedImageRef = useRef<string>('');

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
    let dpr = Math.max(window.devicePixelRatio || 1, 1);

    const drawDataUrl = (dataUrl: string, w: number, h: number) => {
      if (!dataUrl || w <= 0 || h <= 0) return;
      const img = new Image();
      img.onload = () => {
        if (disposed || w <= 0 || h <= 0) return;
        const fit = Math.min(w / img.width, h / img.height);
        ctx.drawImage(img, (w - img.width * fit) / 2, 0, img.width * fit, img.height * fit);
        hasInkRef.current = true;
        loadedImageRef.current = dataUrl;
      };
      img.src = dataUrl;
    };

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const snapshot = hasInkRef.current ? canvas.toDataURL('image/png') : payload.existingSig;
      dpr = Math.max(window.devicePixelRatio || 1, 1);
      logicalWidth = rect.width;
      logicalHeight = Math.max(180, rect.height);
      canvas.width = Math.round(logicalWidth * dpr);
      canvas.height = Math.round(logicalHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const tokens = getComputedStyle(canvas);
      ctx.lineWidth = Number(tokens.getPropertyValue('--signature-width'));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = tokens.getPropertyValue('--signature-ink').trim();

      if (snapshot) {
        drawDataUrl(snapshot, logicalWidth, logicalHeight);
      }
    };

    const rafId = requestAnimationFrame(resizeCanvas);
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);

    const getPos = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (logicalWidth / Math.max(r.width, 1)),
        y: (e.clientY - r.top) * (logicalHeight / Math.max(r.height, 1)),
      };
    };

    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      lastPoint = getPos(e);
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
    };

    const onMove = (e: PointerEvent) => {
      if (!drawing) return;
      e.preventDefault();
      const pt = getPos(e);
      if (pt.x === lastPoint.x && pt.y === lastPoint.y) return;
      lastPoint = pt;
      hasInkRef.current = true;
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    };

    const onUp = () => {
      drawing = false;
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    };
  }, [payload.existingSig]);

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    hasInkRef.current = false;
    loadedImageRef.current = '';
  };

  const handleApply = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasInkRef.current) {
      actions.notifyEmptySignature();
      return;
    }
    actions.applySignature(canvas.toDataURL('image/png'));
  };

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        id="large-sign"
        className="sig-canvas large min-h-[var(--measure-200px)] w-full touch-none rounded-xl border border-[var(--eh-border-strong)] bg-[var(--signature-paper)]"
      />
      <div className="flex gap-2">
        <Button
          type="button"
          id="apply-large-sign"
          className="insp-save-btn min-h-11 flex-1"
          onClick={handleApply}
        >
          אישור חתימה
        </Button>
        <Button
          type="button"
          variant="outline"
          id="clear-large-sign"
          className="insp-print-btn min-h-11"
          onClick={handleClear}
        >
          נקה
        </Button>
      </div>
    </div>
  );
}
