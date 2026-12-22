import { useEffect, useRef } from 'react';
import { Moon, Smartphone, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ProfileSheetPayload, SheetActionCallbacks } from '../../types/sheetBridge';

export function ProfileSheet({
  payload,
  actions,
}: {
  payload: ProfileSheetPayload;
  actions: SheetActionCallbacks;
}) {
  const pwaHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = pwaHostRef.current;
    if (!host) return;
    host.innerHTML = '';
    actions.mountPwaSettings(host);
    return () => {
      host.innerHTML = '';
    };
  }, [actions, payload.activeTech, payload.theme, payload.autoTheme]);

  const nextThemeLabel =
    payload.theme === 'light' ? 'מעבר למצב כהה (גרפיט)' : 'מעבר למצב בהיר';

  return (
    <div className="flex flex-col gap-3">
      <div className="sheet-block">
        <div className="sheet-block-title">
          <span>בחירת טכנאי פעיל (מקומי במכשיר)</span>
        </div>
        <div className="profile-tech-grid">
          {payload.technicians.map((t) => (
            <Button
              key={t.id}
              type="button"
              variant={payload.activeTech === t.id ? 'default' : 'outline'}
              className={cn(
                'profile-tech-btn min-h-11',
                payload.activeTech === t.id && 'active',
              )}
              onClick={() => {
                actions.setActiveTechnician(t.id);
                actions.close();
              }}
            >
              {t.name}
            </Button>
          ))}
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        className="profile-theme-btn min-h-11 justify-start gap-2.5"
        onClick={() => {
          actions.toggleTheme();
          actions.close();
        }}
      >
        {payload.theme === 'light' ? (
          <Moon className="size-[var(--icon-md)]" aria-hidden="true" />
        ) : (
          <Sun className="size-[var(--icon-md)]" aria-hidden="true" />
        )}
        <span>{nextThemeLabel}</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        className="profile-theme-btn min-h-11 justify-start gap-2.5"
        onClick={() => {
          actions.enableAutoTheme();
          actions.close();
        }}
      >
        <Smartphone className="size-[var(--icon-md)]" aria-hidden="true" />
        <span>התאמה אוטומטית למכשיר {payload.autoTheme ? '(פעיל)' : ''}</span>
      </Button>

      <div ref={pwaHostRef} />
    </div>
  );
}
