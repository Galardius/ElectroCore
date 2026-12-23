import {
  ArrowLeft, BedDouble, BookMarked, BookOpenText, Cable, CalendarDays, ChevronLeft,
  ClipboardCheck, ClipboardPen, Cpu, Droplets, Fan, FileClock, FilePenLine, Gauge,
  ScanBarcode, Utensils, Wrench, type LucideIcon,
} from 'lucide-react';
import { dashboard as copy } from '../../content/ui.he.json';
import type { HomeSnapshot, MobileControllerApi } from '../types/homeBridge';

export interface HomeViewProps {
  snapshot: HomeSnapshot;
  hidden: boolean;
  api: MobileControllerApi | null;
}

interface Entry {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  open: () => void;
  frequency?: string;
  label?: string;
}

function getTaskIcon(freq: string, groupLabel: string, title: string): LucideIcon {
  if (freq === 'x') return CalendarDays;
  const text = `${groupLabel} ${title}`;
  if (/מעליות|דלתות/.test(text)) return Cable;
  if (/מיזוג|מנדפים|מפוחים|אוויר/.test(text)) return Fan;
  if (/משאבות|מדחסים|אוטוקלב|קיטור|לחץ/.test(text)) return Gauge;
  if (/Miele|שטיפה|אוסמוזה|מים/i.test(text)) return Droplets;
  if (/מטבח|מזון/.test(text)) return Utensils;
  if (/מיטות/.test(text)) return BedDouble;
  return Wrench;
}

function HomeEntry({ title, subtitle, icon: Icon, open, frequency, label }: Entry) {
  return (
    <button type="button" className="dash-entry" onClick={open}>
      <span className="dash-icon"><Icon aria-hidden="true" /></span>
      <span className="dash-text">
        <bdi>{title}</bdi>
        <small><bdi>{subtitle}</bdi></small>
      </span>
      {label && <span className="dash-tag" data-frequency={frequency}>{label}</span>}
      <ChevronLeft aria-hidden="true" />
    </button>
  );
}

export function HomeView({ snapshot: s, hidden, api }: HomeViewProps) {
  if (hidden) return null;

  const actions = [
    { icon: ScanBarcode, label: copy.scan, hint: copy.manual, open: () => api?.openBarcodeScanner() },
    { icon: ClipboardPen, label: copy.newForm, hint: `${s.formCount} ${copy.forms}`, open: () => api?.openNewInspection() },
    { icon: BookOpenText, label: copy.faults, hint: `${s.faultCount} ${copy.solutions}`, open: () => api?.openFaultListSheet() },
    { icon: BookMarked, label: copy.guides, hint: `${s.guideCount} ${copy.guideCount}`, open: () => api?.openGuidesSheet() },
  ];
  const entries: Entry[] = s.recentItems.length
    ? s.recentItems.map(item => ({
        id: `${item.kind}-${item.id}`,
        title: item.title,
        subtitle: item.subtitle,
        icon: item.kind === 'card' ? Cpu : ClipboardCheck,
        open: () => item.kind === 'card'
          ? api?.openEquipmentCardByBarcode(item.id)
          : api?.openInspectionForm(item.id),
      }))
    : [
        { id: '17120550', title: copy.autoclave, subtitle: `${copy.sterile} 17120550`, icon: Cpu, open: () => api?.openEquipmentCardByBarcode('17120550') },
        { id: 'records', title: copy.records, subtitle: copy.history, icon: FileClock, open: () => api?.openRecordsSheet() },
      ];
  const first = (s.selectedWeek - 1) * 7 + 1;
  const last = s.selectedWeek === 4 ? s.daysInMonth : first + 6;

  return (
    <div id="home-main-content" className="dashboard" dir="rtl">
      <section className="dash-panel dash-summary">
        <button type="button" className="dash-month" onClick={() => api?.jumpToCurrentMonthSchedule()}>
          <span
            className="dash-ring"
            style={{
              backgroundImage: `conic-gradient(var(--pal-blue) 0%, var(--pal-cyan) ${s.progressPct}%, var(--dash-shade) 0)`,
              boxShadow: s.progressPct > 0 ? 'var(--led-glow-active)' : undefined,
            }}
          >
            <b className="num-mono" dir="ltr">{s.progressPct}%</b>
          </span>
          <span>
            <strong>{copy.monthly}</strong>
            <small>{s.monthName} <span className="num-mono" dir="ltr">{s.year}</span> · {copy.local}</small>
            <span className="dash-stats">
              <span><b className="num-mono" dir="ltr">{s.dueCount}</b> {copy.total}</span>
              <span><b className="num-mono" dir="ltr">{s.doneCount}</b> {copy.signed}</span>
              <span><b className="num-mono" dir="ltr">{s.dueCount - s.doneCount}</b> {copy.pending}</span>
            </span>
          </span>
        </button>
        <button type="button" className="dash-link" onClick={() => api?.selectView('inspections')}>
          {copy.all} <ArrowLeft aria-hidden="true" />
        </button>
      </section>

      <section className="dash-panel dash-actions">
        <h2>{copy.actions}</h2>
        <div>
          {actions.map(({ icon: Icon, label, hint, open }) => (
            <button type="button" key={label} onClick={open} title={hint}>
              <Icon aria-hidden="true" />{label}<span className="sr-only"> {hint}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="dash-panel dash-week">
        <div className="dash-heading">
          <h2>{copy.weekly}</h2>
          <button type="button" className="dash-link" onClick={() => api?.jumpToCurrentMonthSchedule()}>
            {copy.schedule} <ArrowLeft aria-hidden="true" />
          </button>
        </div>
        <div className="dash-days">
          {s.weekRows.map(row => (
            <button type="button" key={row.week} aria-controls="home-week-detail"
              aria-pressed={row.week === s.selectedWeek} aria-current={row.isCurrent ? 'date' : undefined}
              onClick={() => api?.selectHomeWeek(row.week)}>
              {copy.week} <span className="num-mono" dir="ltr">{row.week}</span>
              <small>{row.chips.length ? <><span className="num-mono" dir="ltr">{row.chips.length}</span> {copy.tasks}</> : copy.free}</small>
            </button>
          ))}
        </div>
        <div id="home-week-detail" aria-live="polite">
          <div className="dash-heading">
            <h3>{s.isSelectedWeekCurrent ? copy.current : <>{copy.week} <span className="num-mono" dir="ltr">{s.selectedWeek}</span></>} · <bdi className="num-mono" dir="ltr">{first}–{last}</bdi> {s.monthName}</h3>
            <small><span className="num-mono" dir="ltr">{s.selectedWeekTasks.length}</span> {copy.tasks}</small>
          </div>
          {s.selectedWeekTasks.map(task => (
            <HomeEntry key={task.id} id={task.id} title={task.groupLabel}
              subtitle={[task.title, task.assignee].filter(Boolean).join(' · ')}
              icon={getTaskIcon(task.freq, task.groupLabel, task.title)}
              frequency={task.freq} label={task.freqLabel} open={() => api?.openTaskSheet(task.id)} />
          ))}
          {!s.selectedWeekTasks.length && <small>{copy.empty}</small>}
        </div>
      </section>

      <div className="dash-side">
        {s.drafts.map(draft => (
          <button type="button" className="dash-panel dash-draft" key={draft.id}
            onClick={() => api?.openInspectionForm(draft.id)}>
            <span className="dash-heading">
              <strong>{copy.draft}</strong>
              <span className="dash-link">{copy.resume} <ArrowLeft aria-hidden="true" /></span>
            </span>
            <span className="dash-entry">
              <span className="dash-icon"><FilePenLine aria-hidden="true" /></span>
              <span className="dash-text">
                <bdi>{draft.title}</bdi>
                <small><span className="num-mono" dir="ltr">{draft.checkedCount}</span> {copy.of} <span className="num-mono" dir="ltr">{draft.totalCount}</span> {copy.checked}</small>
              </span>
            </span>
            <span className="dash-track"><span style={{ width: `${draft.totalCount ? Math.min(100, draft.checkedCount / draft.totalCount * 100) : 0}%` }} /></span>
          </button>
        ))}
        <section className="dash-panel dash-recent">
          <h2>{s.recentItems.length ? copy.recent : copy.direct}</h2>
          {entries.map(entry => <HomeEntry key={entry.id} {...entry} />)}
        </section>
      </div>
    </div>
  );
}
