import { useState } from 'react';
import {
  ChevronLeft,
  ClipboardCheck,
  Copy,
  FileClock,
  Mail,
  MessageCircle,
  Phone,
  Wrench,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type {
  ContactSheetPayload,
  DomainSheetPayload,
  EquipmentCardSheetPayload,
  FaultDetailSheetPayload,
  FaultListSheetPayload,
  LocationSheetPayload,
  SheetActionCallbacks,
} from '../../types/sheetBridge';

export function LocationSheet({
  payload,
  actions,
}: {
  payload: LocationSheetPayload;
  actions: SheetActionCallbacks;
}) {
  if (payload.bedRow) {
    const b = payload.bedRow;
    return (
      <div className="flex flex-col gap-3">
        <div className="sheet-block">
          <div className="eq-card-kv">
            <div className="eq-kv-row">
              <span className="eq-kv-lbl">מיטות חשמליות</span>
              <span className="eq-kv-val ltr">{b.elec}</span>
            </div>
            <div className="eq-kv-row">
              <span className="eq-kv-lbl">מיטות בדיקה</span>
              <span className="eq-kv-val ltr">{b.exam}</span>
            </div>
            <div className="eq-kv-row">
              <span className="eq-kv-lbl">לולים חשמליים</span>
              <span className="eq-kv-val ltr">{b.cribs}</span>
            </div>
            <div className="eq-kv-row">
              <span className="eq-kv-lbl">סה״כ במחלקה</span>
              <span className="eq-kv-val ltr">{b.total}</span>
            </div>
          </div>
        </div>
        {b.notes && (
          <div className="sheet-block">
            <div className="sheet-block-title">
              <span>הערות</span>
            </div>
            <p>{b.notes}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {payload.serials && payload.serials.length > 0 && (
        <div className="sheet-block">
          <div className="sheet-block-title">
            <span>מספרים סידוריים</span>
          </div>
          <div className="eq-card-kv">
            {payload.serials.map((s) => (
              <div key={s.serial} className="eq-kv-row">
                <span className="eq-kv-lbl">{s.name}</span>
                <span className="eq-kv-val ltr">
                  {s.hasFullCard ? (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="text-link-btn ltr h-auto p-0"
                      onClick={() => actions.openEquipmentCard(s.serial)}
                    >
                      {s.serial} ↗
                    </Button>
                  ) : (
                    s.serial
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {payload.inventory?.map((r, idx) => (
        <div key={`${r.desc}-${idx}`} className="sheet-block">
          <div className="mb-1 text-[length:var(--type-14_5px)] font-bold">{r.desc}</div>
          <div className="text-[length:var(--type-12_5px)] text-[var(--text-secondary)]">
            כמות: <span className="ltr">{r.qty}</span>
            {r.vendor ? ` · ספק: ${r.vendor}` : ''}
          </div>
          {r.notes && (
            <p className="mt-1.5 text-[length:var(--type-12_5px)] text-[var(--text-muted)]">{r.notes}</p>
          )}
        </div>
      ))}
    </div>
  );
}

export function DomainSheet({ payload }: { payload: DomainSheetPayload }) {
  return (
    <div className="flex flex-col gap-3">
      {payload.items.map((it, idx) => (
        <div key={`${it.name}-${idx}`} className="sheet-block">
          <div className="mb-1 text-[length:var(--type-14_5px)] font-bold">{it.name}</div>
          <div className="mb-1 text-[length:var(--type-12_5px)] text-[var(--text-secondary)]">
            מיקום: {it.loc} · ספק: {it.vendor}
          </div>
          <p className="text-[length:var(--type-12_5px)] text-[var(--text-muted)]">{it.note}</p>
        </div>
      ))}
    </div>
  );
}

export function ContactSheet({
  payload,
  actions,
}: {
  payload: ContactSheetPayload;
  actions: SheetActionCallbacks;
}) {
  const hasMeta = payload.phones.length > 0 || Boolean(payload.email) || Boolean(payload.notes);
  return (
    <div className="flex flex-col gap-3">
      <div className="sheet-block">
        {hasMeta ? (
          <>
            {payload.phones.map((p) => (
              <div key={p} className="ltr text-[length:var(--type-15px)] font-bold">
                <a
                  href={`tel:${p.replace(/[^0-9+*]/g, '')}`}
                  className="text-inherit no-underline"
                >
                  {p}
                </a>
              </div>
            ))}
            {payload.email && (
              <div className="ltr mt-1 text-[length:var(--type-13_5px)] text-[var(--text-secondary)]">
                {payload.email}
              </div>
            )}
            {payload.notes && <p className="ct-notes-text">{payload.notes}</p>}
          </>
        ) : (
          <p>אין פרטי התקשרות מוזנים במערכת</p>
        )}
      </div>

      {(payload.canCall || payload.canWa || payload.canMail) && (
        <div className="ct-actions flex gap-2">
          {payload.canCall && (
            <a
              className="ct-icon-btn act-call min-h-11 min-w-11"
              href={`tel:${payload.telHref}`}
              aria-label={`חיוג אל ${payload.contactName}`}
              onClick={() =>
                actions.notifyContactAction('חיוג', payload.contactName, payload.rawPhone)
              }
            >
              <Phone className="size-[var(--icon-md)]" aria-hidden="true" />
            </a>
          )}
          {payload.canWa && (
            <a
              className="ct-icon-btn act-wa min-h-11 min-w-11"
              href={`https://wa.me/${payload.waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`וואטסאפ אל ${payload.contactName}`}
              onClick={() =>
                actions.notifyContactAction('וואטסאפ', payload.contactName, payload.rawPhone)
              }
            >
              <MessageCircle className="size-[var(--icon-md)]" aria-hidden="true" />
            </a>
          )}
          {payload.canMail && (
            <a
              className="ct-icon-btn act-mail min-h-11 min-w-11"
              href={`mailto:${payload.email || ''}`}
              aria-label={`אימייל אל ${payload.contactName}`}
              onClick={() =>
                actions.notifyContactAction('אימייל', payload.contactName, payload.email || '')
              }
            >
              <Mail className="size-[var(--icon-md)]" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export function FaultListSheet({
  payload,
  actions,
}: {
  payload: FaultListSheetPayload;
  actions: SheetActionCallbacks;
}) {
  const [filter, setFilter] = useState('');
  const q = filter.trim().toLowerCase();
  const matched = payload.faults.filter((f) =>
    [f.machine, f.symptom, f.code, f.dept, f.solution]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(q),
  );

  return (
    <div className="flex flex-col gap-3">
      <Input
        className="sheet-filter-input min-h-11 text-base md:text-sm"
        type="text"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="חיפוש לפי קוד, תסמין או מכשיר..."
        aria-label="סינון ספר תקלות"
      />

      {!matched.length ? (
        <div className="empty-state">אין תוצאות בספר התקלות</div>
      ) : (
        <Card className="entries-card gap-0 overflow-hidden p-0">
          {matched.map((f, idx) => (
            <div key={f.id}>
              {idx > 0 && <Separator />}
              <button
                type="button"
                className="entry-row max-md:min-h-11"
                onClick={() => actions.openFaultDetail(f.id)}
              >
                <span className="entry-icon">
                  <Wrench className="size-[var(--icon-md)]" aria-hidden="true" />
                </span>
                <span className="entry-text">
                  <span className="entry-title">
                    {[f.machine, f.code].filter(Boolean).join(' · ')}
                  </span>
                  <span className="entry-sub">{f.symptom}</span>
                </span>
                <ChevronLeft className="entry-chev size-[var(--icon-md)]" aria-hidden="true" />
              </button>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

export function FaultDetailSheet({
  payload,
  actions,
}: {
  payload: FaultDetailSheetPayload;
  actions: SheetActionCallbacks;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="sheet-block">
        <div className="sheet-block-title">
          <span>תסמין / תיאור תקלה</span>
        </div>
        <p>{payload.symptom}</p>
      </div>
      <div className="sheet-block">
        <div className="sheet-block-title">
          <span>אופן טיפול ופתרון</span>
        </div>
        <p>{payload.solution}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        className="action-chip-btn full-width min-h-11"
        onClick={() => actions.openFaultList()}
      >
        חזרה לספר התקלות
      </Button>
    </div>
  );
}

export function EquipmentCardSheet({
  payload,
  actions,
}: {
  payload: EquipmentCardSheetPayload;
  actions: SheetActionCallbacks;
}) {
  const { card } = payload;
  return (
    <div className="flex flex-col gap-3">
      <Card className="entries-card gap-0 overflow-hidden p-0">
        <button
          type="button"
          className="entry-row max-md:min-h-11"
          onClick={() => actions.copySerial(card.serial)}
        >
          <span className="entry-icon">
            <Copy className="size-[var(--icon-md)]" aria-hidden="true" />
          </span>
          <span className="entry-text">
            <span className="entry-title">העתקת מספר סידורי</span>
            <span className="entry-sub ltr-val font-mono">{card.serial}</span>
          </span>
          <ChevronLeft className="entry-chev size-[var(--icon-md)]" aria-hidden="true" />
        </button>
        <Separator />
        <button
          type="button"
          className="entry-row max-md:min-h-11"
          onClick={() => {
            actions.close();
            actions.openInspectionForm('autoclave-m');
          }}
        >
          <span className="entry-icon">
            <ClipboardCheck className="size-[var(--icon-md)]" aria-hidden="true" />
          </span>
          <span className="entry-text">
            <span className="entry-title">ביקורת חודשית</span>
            <span className="entry-sub">טופס אוטוקלבים</span>
          </span>
          <ChevronLeft className="entry-chev size-[var(--icon-md)]" aria-hidden="true" />
        </button>
        <Separator />
        <button
          type="button"
          className="entry-row max-md:min-h-11"
          onClick={() => actions.openRecords('autoclave')}
        >
          <span className="entry-icon">
            <FileClock className="size-[var(--icon-md)]" aria-hidden="true" />
          </span>
          <span className="entry-text">
            <span className="entry-title">היסטוריית טפסים</span>
            <span className="entry-sub">כל האוטוקלבים</span>
          </span>
          <ChevronLeft className="entry-chev size-[var(--icon-md)]" aria-hidden="true" />
        </button>
        <Separator />
        <button
          type="button"
          className="entry-row max-md:min-h-11"
          onClick={() => actions.searchContactByName(card.vendor)}
        >
          <span className="entry-icon">
            <Phone className="size-[var(--icon-md)]" aria-hidden="true" />
          </span>
          <span className="entry-text">
            <span className="entry-title">פרטי ספק</span>
            <span className="entry-sub">{card.vendor}</span>
          </span>
          <ChevronLeft className="entry-chev size-[var(--icon-md)]" aria-hidden="true" />
        </button>
      </Card>

      <div className="sheet-block">
        <div className="sheet-block-title">
          <span>נתוני מכשיר</span>
        </div>
        <div className="eq-card-kv">
          <div className="eq-kv-row">
            <span className="eq-kv-lbl">סוג ציוד</span>
            <span className="eq-kv-val">{card.type}</span>
          </div>
          <div className="eq-kv-row">
            <span className="eq-kv-lbl">יצרן / ספק</span>
            <span className="eq-kv-val">{card.vendor}</span>
          </div>
          <div className="eq-kv-row">
            <span className="eq-kv-lbl">מיקום</span>
            <span className="eq-kv-val">{card.location}</span>
          </div>
          <div className="eq-kv-row">
            <span className="eq-kv-lbl">נפח</span>
            <span className="eq-kv-val">{card.volume}</span>
          </div>
          <div className="eq-kv-row">
            <span className="eq-kv-lbl">מספר סידורי</span>
            <span className="eq-kv-val ltr">{card.serial}</span>
          </div>
          <div className="eq-kv-row">
            <span className="eq-kv-lbl">מחולל קיטור משויך</span>
            <span className="eq-kv-val">{card.pairedUnit}</span>
          </div>
        </div>
      </div>

      <div className="sheet-block">
        <div className="sheet-block-title">
          <span>מפרט טיפולים תקופתיים</span>
        </div>
        {card.specs.map((sp, idx) => (
          <div key={`${sp.freq}-${idx}`} className="eq-spec-row">
            <Badge variant="outline" className={cn('insp-freq-outline', `freq-${sp.cls}`)}>
              {sp.freq}
            </Badge>
            <span>{sp.text}</span>
          </div>
        ))}
      </div>

      <div className="sheet-block">
        <div className="sheet-block-title">
          <span>הערות מערכת</span>
        </div>
        <p>{card.notes}</p>
      </div>

      {payload.faults.length > 0 && (
        <div className="sheet-block">
          <div className="sheet-block-title">
            <span>תקלות ופתרונות מהספר (Tuttnauer)</span>
          </div>
          {payload.faults.map((f, idx) => (
            <div
              key={`${f.code || 'fault'}-${idx}`}
              className="border-b border-[var(--border)] py-2 text-[length:var(--type-13px)] last:border-b-0"
            >
              <div className="mb-0.5 font-bold text-[var(--text)]">
                {f.code ? (
                  <>
                    <span className="ltr-val text-[var(--primary)]">{f.code}</span> —{' '}
                  </>
                ) : null}
                {f.symptom}
              </div>
              <div className="leading-snug text-[var(--text-muted)]">{f.solution}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
