import { useCallback, useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react';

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

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const activeEl = container.querySelector<HTMLElement>('[data-seg-active="true"]');
    if (!activeEl) {
      setRect(null);
      return;
    }

    setRect({
      x: activeEl.offsetLeft,
      y: activeEl.offsetTop,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
    });
  }, [containerRef]);

  useLayoutEffect(() => {
    measure();

    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(() => measure());
    observer.observe(container);

    return () => observer.disconnect();
  }, [containerRef, activeKey, measure]);

  if (!rect || rect.width === 0) {
    return { opacity: 0 };
  }

  return {
    opacity: 1,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    transform: `translate3d(${rect.x}px, ${rect.y}px, 0)`,
  };
}
