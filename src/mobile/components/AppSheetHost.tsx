import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import type { SheetActionCallbacks, SheetPayload } from '../types/sheetBridge';
import { AlertsSheet, GuidesSheet, RecordsSheet, TaskSheet } from './sheets/OperationalSheets';
import { ProfileSheet } from './sheets/ProfileSheet';
import {
  ContactSheet,
  DomainSheet,
  EquipmentCardSheet,
  FaultDetailSheet,
  FaultListSheet,
  LocationSheet,
} from './sheets/ReferenceSheets';
import { SignatureSheet } from './sheets/SignatureSheet';

export interface AppSheetHostProps {
  payload: SheetPayload | null;
  isWideScreen: boolean;
  actions: SheetActionCallbacks;
}

function SheetBody({
  payload,
  actions,
}: {
  payload: SheetPayload;
  actions: SheetActionCallbacks;
}) {
  switch (payload.kind) {
    case 'signature':
      return <SignatureSheet payload={payload} actions={actions} />;
    case 'location':
      return <LocationSheet payload={payload} actions={actions} />;
    case 'contact':
      return <ContactSheet payload={payload} actions={actions} />;
    case 'task':
      return <TaskSheet payload={payload} actions={actions} />;
    case 'domain':
      return <DomainSheet payload={payload} />;
    case 'alerts':
      return <AlertsSheet payload={payload} actions={actions} />;
    case 'records':
      return <RecordsSheet payload={payload} actions={actions} />;
    case 'fault-list':
      return <FaultListSheet payload={payload} actions={actions} />;
    case 'fault-detail':
      return <FaultDetailSheet payload={payload} actions={actions} />;
    case 'guides':
      return <GuidesSheet payload={payload} actions={actions} />;
    case 'profile':
      return <ProfileSheet payload={payload} actions={actions} />;
    case 'equipment-card':
      return <EquipmentCardSheet payload={payload} actions={actions} />;
  }
}

export function AppSheetHost({ payload, isWideScreen, actions }: AppSheetHostProps) {
  const open = payload !== null;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) actions.close();
  };

  if (isWideScreen) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          dir="rtl"
          showCloseButton={false}
          className="mx-portal flex max-h-[var(--measure-86vh)] flex-col gap-0 overflow-hidden rounded-[var(--curve-20px)] border border-[var(--eh-border-strong)] bg-[var(--eh-surface)] p-0 text-[var(--eh-text)] shadow-[var(--eh-float)] sm:max-w-[var(--measure-560px)]"
        >
          <DialogHeader className="flex flex-row items-start justify-between gap-3 border-b border-[var(--eh-border)] px-6 pb-4 pt-5 text-start">
            <div className="min-w-0 flex-1">
              <DialogTitle id="sheet-title" className="text-start text-base font-semibold">
                {payload?.title ?? 'פרטים'}
              </DialogTitle>
              <DialogDescription
                id="sheet-subtitle"
                className={
                  payload?.subtitle
                    ? 'mt-0.5 text-start text-[length:var(--type-13px)] text-[var(--eh-text-muted)]'
                    : 'sr-only'
                }
              >
                {payload?.subtitle || 'פרטים נוספים'}
              </DialogDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              id="sheet-close"
              aria-label="סגור"
              className="circle-btn min-h-10 min-w-10 shrink-0"
              onClick={actions.close}
            >
              <X className="size-[var(--icon-md)]" aria-hidden="true" />
            </Button>
          </DialogHeader>

          <ScrollArea className="max-h-[calc(var(--measure-86vh)_-_var(--measure-88px))] flex-1">
            <div id="sheet-body" className="flex flex-col gap-3 px-6 pb-6 pt-4">
              {payload ? <SheetBody payload={payload} actions={actions} /> : null}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="bottom"
        dir="rtl"
        showCloseButton={false}
        className="mx-portal flex max-h-[var(--measure-86vh)] flex-col gap-0 overflow-hidden rounded-t-[var(--curve-20px)] border-t border-[var(--eh-border-strong)] bg-[var(--eh-surface)] p-0 text-[var(--eh-text)] shadow-[var(--eh-float)]"
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 mb-1 h-1 w-9 shrink-0 rounded-full bg-[var(--eh-border-strong)]"
        />
        <SheetHeader className="flex flex-row items-start justify-between gap-3 border-b border-[var(--eh-border)] px-4 pb-3 pt-2 text-start">
          <div className="min-w-0 flex-1">
            <SheetTitle id="sheet-title" className="text-start text-base font-semibold">
              {payload?.title ?? 'פרטים'}
            </SheetTitle>
            <SheetDescription
              id="sheet-subtitle"
              className={
                payload?.subtitle
                  ? 'mt-0.5 text-start text-[length:var(--type-12_5px)] text-[var(--eh-text-muted)]'
                  : 'sr-only'
              }
            >
              {payload?.subtitle || 'פרטים נוספים'}
            </SheetDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            id="sheet-close"
            aria-label="סגור"
            className="circle-btn min-h-11 min-w-11 shrink-0"
            onClick={actions.close}
          >
            <X className="size-[var(--icon-md)]" aria-hidden="true" />
          </Button>
        </SheetHeader>

        <ScrollArea className="max-h-[calc(var(--measure-86vh)_-_var(--measure-96px))] flex-1">
          <div
            id="sheet-body"
            className="flex flex-col gap-3 px-4 pt-3.5 pb-[max(var(--space-1_5rem),env(safe-area-inset-bottom))]"
          >
            {payload ? <SheetBody payload={payload} actions={actions} /> : null}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
