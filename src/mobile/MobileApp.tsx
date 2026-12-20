import { useEffect, useRef } from 'react';
import { mountMobileApp } from './mobileController';
import { MOBILE_SHELL_HTML } from './mobileShell';
import './mobile.css';
import './desktop.css';

export default function Workspace() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    el.innerHTML = MOBILE_SHELL_HTML;
    const cleanup = mountMobileApp(el);

    return () => {
      cleanup();
      el.innerHTML = '';
    };
  }, []);

  return <div ref={rootRef} className="ec-mobile-root" dir="rtl" />;
}
