import { useEffect, useRef } from 'react';
import { mountMobileApp } from './mobileController';
import { MOBILE_SHELL_HTML } from './mobileShell';
import './mobile.css';

export interface MobileAppProps {
  onSwitchToDesktop?: () => void;
}

export default function MobileApp({ onSwitchToDesktop }: MobileAppProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const switchRef = useRef(onSwitchToDesktop);

  useEffect(() => {
    switchRef.current = onSwitchToDesktop;
  }, [onSwitchToDesktop]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;

    el.innerHTML = MOBILE_SHELL_HTML;
    const cleanup = mountMobileApp(el, {
      onSwitchToDesktop: () => switchRef.current?.(),
    });

    return () => {
      cleanup();
      el.innerHTML = '';
    };
  }, []);

  return <div ref={rootRef} className="ec-mobile-root" dir="rtl" />;
}
