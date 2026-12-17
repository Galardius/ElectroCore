import { useEffect } from 'react';

export interface ToastProps {
  message: string;
  visible: boolean;
  onHide: () => void;
  durationMs?: number;
}

/**
 * Neumorphic floating status toast with automatic 2500ms dismissal.
 */
export function Toast({
  message,
  visible,
  onHide,
  durationMs = 2500,
}: ToastProps) {
  useEffect(() => {
    if (!visible) return undefined;
    const timer = window.setTimeout(onHide, durationMs);
    return () => window.clearTimeout(timer);
  }, [visible, message, durationMs, onHide]);

  return (
    <div
      className={`toast u-card no-print ${visible ? 'show' : ''}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-hidden={!visible}
    >
      <span className="dot-orange" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
