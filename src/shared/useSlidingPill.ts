import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';

interface PillRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Tracks the active tab (`[data-seg-active="true"]`) inside a `.seg-control`
 * container and returns inline positioning styles for its sliding `.seg-pill`.
 */
export function useSlidingPill(
  containerRef: RefObject<HTMLElement | null>,
  activeKey: string,
): CSSProperties {
  const [rect, setRect] = useState<PillRect | null>(null);
  const [animate, setAnimate] = useState(false);
  const initializedRef = useRef(false);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const activeEl = container.querySelector<HTMLElement>('[data-seg-active="true"]');
    if (!activeEl) {
      setRect(null);
      return;
    }

    const nextRect: PillRect = {
      x: activeEl.offsetLeft,
      y: activeEl.offsetTop,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
    };

    setRect((prev) => {
      if (
        prev &&
        prev.x === nextRect.x &&
        prev.y === nextRect.y &&
        prev.width === nextRect.width &&
        prev.height === nextRect.height
      ) {
        return prev;
      }
      return nextRect;
    });

    if (!initializedRef.current && nextRect.width > 0) {
      initializedRef.current = true;
      requestAnimationFrame(() => setAnimate(true));
    }
  }, [containerRef]);

  useLayoutEffect(() => {
    measure();

    const container = containerRef.current;
    if (!container) return undefined;

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => measure());
      observer.observe(container);
    }

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [containerRef, activeKey, measure]);

  if (!rect || rect.width === 0) {
    return { opacity: 0, transition: 'none' };
  }

  return {
    opacity: 1,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    transform: `translate3d(${rect.x}px, ${rect.y}px, 0)`,
    transition: animate ? undefined : 'none',
  };
}
