import {
  BookOpenText,
  ChevronLeft,
  CircleCheck,
  ClipboardList,
  Printer,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type {
  AlertsSheetPayload,
  GuidesSheetPayload,
  RecordsSheetPayload,
  SheetActionCallbacks,
  TaskSheetPayload,
} from '../../types/sheetBridge';

export function TaskSheet({
  payload,
  actions,
}: {
  payload: TaskSheetPayload;
  actions: SheetActionCallbacks;
}) {
  return (
    <div className="flex flex-col gap-3">
      {payload.linkedForm && (
        <Card className="entries-card gap-0 overflow-hidden p-0">
          <button
            type="button"
            className="entry-row max-md:min-h-11"
            onClick={() => {
              actions.close();
              actions.openInspectionForm(payload.linkedForm!.id);
            }}
          >
            <span className="entry-icon">
              <ClipboardList className="size-[var(--icon-md)]" aria-hidden="true" />
            </span>
            <span className="entry-text">
              <span className="entry-title">פתיחת טופס ביקורת</span>
              <span className="entry-sub">{payload.linkedForm.tab}</span>
            </span>
            <ChevronLeft className="entry-chev size-[var(--icon-md)]" aria-hidden="true" />
          </button>
        </Card>
      )}

      <div className="flex flex-wrap gap-1.5">
        <Badge variant="outline" className={cn('pill', `pill-${payload.freq}`)}>
          {payload.freqLabel}
        </Badge>
        <Badge variant="outline" className="pill pill-neutral">
          {payload.monthLabel}
        </Badge>
      </div>

      <div className="sheet-block">
        <div className="sheet-block-title">
          <span>שיוך משימה לתכנון הצוות</span>
        </div>
        <div className="assign-row" id="sheet-assign-row">
          {payload.assignees.map((a) => (
            <Button
              key={a}
              type="button"
              variant={payload.assignee === a ? 'default' : 'outline'}
              size="sm"
              className={cn(
                'assign-btn max-md:min-h-11',
                payload.assignee === a && 'active',
              )}
              onClick={() => actions.setTaskAssignee(payload.taskId, a)}
            >
              {a}
            </Button>
          ))}
        </div>
      </div>

      <div className="sheet-block">
        <div className="sheet-block-title">
          <span>תיאור ומפרט מתוכנן</span>
        </div>
        <p>{payload.specText}</p>
      </div>
    </div>
  );
}

export function AlertsSheet({
  payload,
  actions,
}: {
  payload: AlertsSheetPayload;
  actions: SheetActionCallbacks;
}) {
  if (!payload.pending.length && !payload.completed.length) {
    return <div className="empty-state">אין ביקורות ממתינות לחודש {payload.monthName}</div>;
  }

  return (
    <div className="flex flex-col gap-3">
      {payload.pending.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-xs font-extrabold text-[var(--accent-text)]">
            ממתינות לביצוע (<span dir="ltr">{payload.pending.length}</span>)
          </div>
          <Card className="entries-card gap-0 overflow-hidden p-0">
            {payload.pending.map((f, idx) => (
              <div key={f.id}>
                {idx > 0 && <Separator />}
                <button
                  type="button"
                  className="entry-row max-md:min-h-11"
                  onClick={() => {
                    actions.close();
                    actions.openInspectionForm(f.id);
                  }}
                >
                  <span className="entry-icon">
                    <ClipboardList className="size-[var(--icon-md)]" aria-hidden="true" />
                  </span>
                  <span className="entry-text">
                    <span className="entry-title">{f.tab}</span>
                    <span className="entry-sub">{f.freq} · לחץ לביצוע וחתימה</span>
                  </span>
                  <ChevronLeft className="entry-chev size-[var(--icon-md)]" aria-hidden="true" />
                </button>
              </div>
            ))}
          </Card>
        </div>
      )}

      {payload.completed.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="mt-1 text-xs font-bold text-[var(--accent-text)]">
            נחתמו ונשמרו במכשיר (<span dir="ltr">{payload.completed.length}</span>)
          </div>
          <Card className="entries-card gap-0 overflow-hidden p-0">
            {payload.completed.map((f, idx) => (
              <div key={f.id}>
                {idx > 0 && <Separator />}
                <button
                  type="button"
                  className="entry-row max-md:min-h-11"
                  onClick={() => {
                    actions.close();
                    actions.openInspectionForm(f.id);
                  }}
                >
                  <span className="entry-icon">
                    <CircleCheck className="size-[var(--icon-md)]" aria-hidden="true" />
                  </span>
                  <span className="entry-text">
                    <span className="entry-title">{f.tab}</span>
                    <span className="entry-sub">
                      נחתם ע״י {f.tech} · <span dir="ltr">{f.date}</span>
                    </span>
                  </span>
                  <ChevronLeft className="entry-chev size-[var(--icon-md)]" aria-hidden="true" />
                </button>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
}

export function RecordsSheet({
  payload,
  actions,
}: {
  payload: RecordsSheetPayload;
  actions: SheetActionCallbacks;
}) {
  if (!payload.records.length) {
    return <div className="empty-state">אין טפסים חתומים שמורים במכשיר</div>;
  }

  return (
    <Card className="entries-card gap-0 overflow-hidden p-0">
      {payload.records.map((r, idx) => (
        <div key={`${r.index}-${r.title}`}>
          {idx > 0 && <Separator />}
          <button
            type="button"
            className="entry-row max-md:min-h-11"
            onClick={() => actions.printSavedRecord(r.index)}
          >
            <span className="entry-icon">
              <Printer className="size-[var(--icon-md)]" aria-hidden="true" />
            </span>
            <span className="entry-text">
              <span className="entry-title">{r.title}</span>
              <span className="entry-sub">{r.subtitle}</span>
            </span>
            <ChevronLeft className="entry-chev size-[var(--icon-md)]" aria-hidden="true" />
          </button>
        </div>
      ))}
    </Card>
  );
}

export function GuidesSheet({
  payload,
  actions,
}: {
  payload: GuidesSheetPayload;
  actions: SheetActionCallbacks;
}) {
  return (
    <div className="flex flex-col gap-3">
      {payload.guides.map((g) => (
        <details key={g.title} className="sheet-block">
          <summary>{g.title}</summary>
          <p>{g.text}</p>
        </details>
      ))}

      <Card className="entries-card gap-0 overflow-hidden p-0">
        <button
          type="button"
          className="entry-row max-md:min-h-11"
          onClick={() => actions.openEquipmentCard('17120550')}
        >
          <span className="entry-icon">
            <BookOpenText className="size-[var(--icon-md)]" aria-hidden="true" />
          </span>
          <span className="entry-text">
            <span className="entry-title">
              מפרט אוטוקלב <span dir="ltr">11</span>
            </span>
            <span className="entry-sub">צפייה בכרטיס הציוד המלא</span>
          </span>
          <ChevronLeft className="entry-chev size-[var(--icon-md)]" aria-hidden="true" />
        </button>
      </Card>
    </div>
  );
}
