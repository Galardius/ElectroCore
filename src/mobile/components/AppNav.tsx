import { CalendarDays, ClipboardCheck, Home, Layers, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type AppView = 'home' | 'schedule' | 'inspections' | 'equipment' | 'team';

interface NavItem {
  id: AppView;
  label: string;
  Icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'בית', Icon: Home },
  { id: 'schedule', label: 'טיפולים', Icon: CalendarDays },
  { id: 'inspections', label: 'ביקורות', Icon: ClipboardCheck },
  { id: 'equipment', label: 'ציוד', Icon: Layers },
  { id: 'team', label: 'אנשי קשר', Icon: Users },
];

export interface AppNavProps {
  activeView: AppView;
  onSelect: (view: AppView) => void;
}

export function AppNav({ activeView, onSelect }: AppNavProps) {
  return (
    <nav
      className={cn(
        'bottom-nav',
        // Mobile edge-to-edge dock
        'fixed inset-x-0 bottom-0 z-40 grid h-[calc(var(--nav-height)+env(safe-area-inset-bottom))] grid-cols-5 items-center border-t border-[var(--eh-border-strong)] bg-[var(--eh-surface)]/95 px-1 pt-1 pb-[max(var(--space-0_375rem),env(safe-area-inset-bottom))] shadow-none backdrop-blur-md',
        // Desktop inline centered top nav
        'min-[769px]:static min-[769px]:flex min-[769px]:h-auto min-[769px]:w-auto min-[769px]:items-center min-[769px]:gap-1 min-[769px]:border-0 min-[769px]:bg-transparent min-[769px]:p-0 min-[769px]:backdrop-blur-none',
      )}
      id="bottom-nav"
      aria-label="ניווט ראשי"
      dir="rtl"
    >
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const isActive = activeView === id;
        return (
          <Button
            key={id}
            type="button"
            variant="ghost"
            data-nav={id}
            aria-current={isActive ? 'page' : 'false'}
            className={cn(
              'bottom-nav-item relative flex h-auto min-h-11 w-full flex-col items-center justify-center gap-1 rounded-lg border-0 bg-transparent px-0.5 py-1.5 text-[length:var(--type-12px)] leading-none font-medium whitespace-nowrap text-[var(--eh-text-muted)] shadow-none transition-colors hover:bg-[var(--eh-surface-hover)] hover:text-[var(--eh-text)]',
              'min-[769px]:h-11 min-[769px]:w-auto min-[769px]:flex-row min-[769px]:gap-1.5 min-[769px]:rounded-lg min-[769px]:px-3.5 min-[769px]:py-0 min-[769px]:text-[length:var(--type-13_5px)]',
              isActive &&
                'active text-[var(--accent-text)] font-semibold min-[769px]:bg-[var(--accent-soft)] min-[769px]:text-[var(--accent-text)]',
            )}
            onClick={() => onSelect(id)}
          >
            <span className="bn-icon inline-flex items-center justify-center min-[769px]:hidden min-[1100px]:inline-flex" aria-hidden="true">
              <Icon size="var(--icon-md)" strokeWidth={isActive ? 'var(--icon-stroke-active)' : 'var(--icon-stroke)'} />
            </span>
            <span className="whitespace-nowrap">{label}</span>
          </Button>
        );
      })}
    </nav>
  );
}
