import { useLayoutEffect, useRef } from 'react';

// An inspection can open above an equipment drawer. Only the top panel handles keys.
const panels: HTMLElement[] = [];
const focusable = 'button, a[href], select, textarea, input, summary, [tabindex]';

export function useDialogPanel<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  const dismiss = useRef(onClose);
  useLayoutEffect(() => { dismiss.current = onClose; }, [onClose]);

  useLayoutEffect(() => {
    const panel = ref.current;
    if (!open || !panel) return;
    const previous = document.activeElement;
    const backdrop = panel.parentElement;
    const viewport = window.visualViewport;
    const under = panels.at(-1);
    if (under) under.inert = true;
    panels.push(panel);

    const fit = () => {
      if (!viewport || !backdrop || viewport.scale !== 1) return;
      backdrop.style.setProperty('--visible-height', viewport.height + 'px');
      backdrop.style.setProperty('--visible-top', viewport.offsetTop + 'px');
      const active = document.activeElement;
      if (active instanceof HTMLElement && panel.contains(active) && active.matches('input,select,textarea')) {
        active.scrollIntoView?.({ block: 'nearest' });
      }
    };
    fit();
    viewport?.addEventListener('resize', fit);
    viewport?.addEventListener('scroll', fit);
    (panel.querySelector<HTMLElement>('[data-initial-focus]') ?? panel).focus({ preventScroll: true });

    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || panels.at(-1) !== panel) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        dismiss.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(focusable))
        .filter((item) => item.tabIndex >= 0 && !item.matches(':disabled') && item.getClientRects().length);
      const active = document.activeElement;
      const boundary = event.shiftKey ? items[0] : items.at(-1);
      if (!items.length || active === panel || active === boundary || !panel.contains(active)) {
        event.preventDefault();
        ((event.shiftKey ? items.at(-1) : items[0]) ?? panel).focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      viewport?.removeEventListener('resize', fit);
      viewport?.removeEventListener('scroll', fit);
      const wasTop = panels.at(-1) === panel;
      panels.splice(panels.indexOf(panel), 1);
      if (!wasTop) return;
      const next = panels.at(-1);
      if (next) next.inert = false;
      if (previous instanceof HTMLElement && previous.isConnected && (!next || next.contains(previous))) {
        previous.focus({ preventScroll: true });
      } else {
        next?.focus({ preventScroll: true });
      }
    };
  }, [open]);
  return ref;
}
