import { useEffect, useState } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import Workspace from '../mobile/MobileApp';

type ThemeMode = 'light' | 'dark' | 'system';

function readDocumentTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'system';
  const raw =
    document.documentElement.getAttribute('data-theme') ??
    document.documentElement.getAttribute('data-mobile-theme');
  return raw === 'dark' || raw === 'light' ? raw : 'system';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(readDocumentTheme);

  useEffect(() => {
    const syncTheme = () => setTheme(readDocumentTheme());
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-mobile-theme'],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <TooltipProvider delayDuration={150}>
      <Workspace />
      <Toaster position="bottom-center" theme={theme} />
    </TooltipProvider>
  );
}
