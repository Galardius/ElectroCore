import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import uiText from '../content/ui.he.json';

const PRINT_INK_COLOR = '#0F172A';

interface NormalizedPoint {
  x: number;
  y: number;
}

export interface SignaturePadProps {
  onChange?: (pngDataUrl: string | null) => void;
  onClear?: () => void;
  label?: string;
  clearLabel?: string;
  placeholder?: string;
}

/**
 * Resize-safe, Retina-sharp digital signature pad.
 * Stores strokes as normalized [0..1] vector coordinates so mobile rotation
 * or keyboard resize never erases the signature. Exports print-safe dark ink PNG.
 */
export function SignaturePad({
  onChange,
  onClear,
  label = uiText.signature.label,
  clearLabel = uiText.signature.clear,
  placeholder = uiText.signature.placeholder,
}: SignaturePadProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<NormalizedPoint[][]>([]);
  const isDrawingRef = useRef(false);
  const [hasSignature, setHasSignature] = useState(false);

  const drawStrokes = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      strokeColor: string,
      lineWidth: number
    ) => {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = strokeColor;
      ctx.fillStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const stroke of strokesRef.current) {
        if (stroke.length === 0) continue;
        if (stroke.length === 1) {
          ctx.beginPath();
          ctx.arc(
            stroke[0].x * width,
            stroke[0].y * height,
            lineWidth / 2,
            0,
            Math.PI * 2,
          );
          ctx.fill();
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(stroke[0].x * width, stroke[0].y * height);
        for (let i = 1; i < stroke.length; i += 1) {
          ctx.lineTo(stroke[i].x * width, stroke[i].y * height);
        }
        ctx.stroke();
      }
    },
    []
  );

  const redrawScreen = useCallback(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const rect = wrapper.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const uiColor =
      getComputedStyle(document.documentElement)
        .getPropertyValue('--sig-stroke-ui')
        .trim() || '#00E5FF';

    drawStrokes(ctx, rect.width, rect.height, uiColor, 2.2);
  }, [drawStrokes]);

  const exportPrintPng = useCallback(() => {
    if (strokesRef.current.length === 0) {
      onChange?.(null);
      return;
    }

    const exportWidth = 600;
    const exportHeight = 200;
    const offscreen = document.createElement('canvas');
    offscreen.width = exportWidth;
    offscreen.height = exportHeight;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    drawStrokes(ctx, exportWidth, exportHeight, PRINT_INK_COLOR, 3.2);
    onChange?.(offscreen.toDataURL('image/png'));
  }, [drawStrokes, onChange]);

  useEffect(() => {
    redrawScreen();
    const wrapper = wrapperRef.current;
    if (!wrapper) return undefined;

    const resizeObserver = new ResizeObserver(() => redrawScreen());
    resizeObserver.observe(wrapper);

    const themeObserver = new MutationObserver(() => redrawScreen());
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, [redrawScreen]);

  const getNormalizedPoint = (e: PointerEvent<HTMLCanvasElement>): NormalizedPoint => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    isDrawingRef.current = true;
    const pt = getNormalizedPoint(e);
    strokesRef.current.push([pt]);
    setHasSignature(true);
    canvasRef.current.setPointerCapture(e.pointerId);
    redrawScreen();
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const currentStroke = strokesRef.current[strokesRef.current.length - 1];
    currentStroke.push(getNormalizedPoint(e));
    redrawScreen();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    exportPrintPng();
  };

  const handleClear = () => {
    strokesRef.current = [];
    setHasSignature(false);
    redrawScreen();
    onChange?.(null);
    onClear?.();
  };

  return (
    <div>
      <div className="sig-header">
        <span className="f-label" style={{ marginBottom: 0, lineHeight: 1 }}>
          {label}
        </span>
        <button
          type="button"
          className="btn-neu btn-neu-sm"
          onClick={handleClear}
        >
          {clearLabel}
        </button>
      </div>

      <div ref={wrapperRef} className="sig-well u-inset">
        <canvas
          ref={canvasRef}
          className="sig-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
        <div className="sig-guide" aria-hidden="true" />
        {!hasSignature && <div className="sig-placeholder">{placeholder}</div>}
      </div>
    </div>
  );
}
