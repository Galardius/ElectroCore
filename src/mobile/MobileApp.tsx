import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { mountMobileApp } from './mobileController';
import { MOBILE_SHELL_HTML } from './mobileShell';
import ScheduleBoard from './ScheduleBoard';
import './mobile.css';
import './desktop.css';

export default function Workspace() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [scheduleMount, setScheduleMount] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    el.innerHTML = MOBILE_SHELL_HTML;
    setScheduleMount(el.querySelector('#schedule-board-mount'));
    const cleanup = mountMobileApp(el);

    return () => {
      setScheduleMount(null);
      cleanup();
      el.innerHTML = '';
    };
  }, []);

  return (
    <div ref={rootRef} className="ec-mobile-root" dir="rtl">
      {scheduleMount ? createPortal(<ScheduleBoard />, scheduleMount) : null}
    </div>
  );
}
