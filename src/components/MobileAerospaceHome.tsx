import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Moon,
  Sun,
} from 'lucide-react';
import { diffDaysIso } from '../domain/clock';
import { useMechanix } from '../store/MechanixContext';
import '../styles/aerospace-mobile.css';

const WEEKDAYS_HE = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
const MONTHS_HE = [
  'ינואר',
  'פברואר',
  'מרץ',
  'אפריל',
  'מאי',
  'יוני',
  'יולי',
  'אוגוסט',
  'ספטמבר',
  'אוקטובר',
  'נובמבר',
  'דצמבר',
];

interface CalendarCell {
  iso: string;
  day: number;
  outside: boolean;
}

/** Crisp 4-corner QR scanner icon matching the reference geometry */
const ScanQrIcon: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 9.5V6.5A2.5 2.5 0 0 1 6.5 4H9.5" />
    <path d="M18.5 4h3A2.5 2.5 0 0 1 24 6.5v3" />
    <path d="M24 18.5v3a2.5 2.5 0 0 1-2.5 2.5h-3" />
    <path d="M9.5 24h-3A2.5 2.5 0 0 1 4 21.5v-3" />
    <rect x="9" y="9" width="3.5" height="3.5" rx="0.6" fill="currentColor" stroke="none" />
    <rect x="15.5" y="9" width="3.5" height="3.5" rx="0.6" fill="currentColor" stroke="none" />
    <rect x="9" y="15.5" width="3.5" height="3.5" rx="0.6" fill="currentColor" stroke="none" />
    <rect x="15.5" y="15.5" width="3.5" height="3.5" rx="0.6" fill="currentColor" stroke="none" />
  </svg>
);

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const dt = new Date(year, monthIndex, day);
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}

export const MobileAerospaceHome: React.FC = () => {
  const {
    todayIso,
    schedules,
    alerts,
    overdueAlerts,
    theme,
    toggleTheme,
    setBellOpen,
    setQrOpen,
    setActiveView,
    startInspection,
  } = useMechanix();

  const [year, setYear] = useState<number>(() => Number(todayIso.slice(0, 4)));
  const [month, setMonth] = useState<number>(() => Number(todayIso.slice(5, 7)) - 1);
  const [selectedIso, setSelectedIso] = useState<string>(todayIso);

  const monthPrefix = `${year}-${pad2(month + 1)}-`;

  const dayStatusMap = useMemo(() => {
    const map = new Map<string, { scheduled: boolean; overdue: boolean }>();
    for (const s of schedules) {
      const delta = diffDaysIso(todayIso, s.next_due_date);
      const prev = map.get(s.next_due_date) ?? { scheduled: false, overdue: false };
      if (delta < 0) {
        prev.overdue = true;
      } else {
        prev.scheduled = true;
      }
      map.set(s.next_due_date, prev);
    }
    return map;
  }, [schedules, todayIso]);

  const monthCount = useMemo(
    () => schedules.filter((s) => s.next_due_date.startsWith(monthPrefix)).length,
    [schedules, monthPrefix]
  );

  const weekCount = useMemo(
    () =>
      schedules.filter((s) => {
        const delta = diffDaysIso(todayIso, s.next_due_date);
        return delta >= 0 && delta <= 6;
      }).length,
    [schedules, todayIso]
  );

  const cells = useMemo<CalendarCell[]>(() => {
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalSlots = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
    const result: CalendarCell[] = [];

    for (let i = 0; i < totalSlots; i++) {
      const dayNum = i - firstWeekday + 1;
      const dt = new Date(year, month, dayNum);
      result.push({
        iso: toIsoDate(dt.getFullYear(), dt.getMonth(), dt.getDate()),
        day: dt.getDate(),
        outside: dayNum < 1 || dayNum > daysInMonth,
      });
    }
    return result;
  }, [year, month]);

  const moveMonth = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
  };

  const handleStartInspection = () => {
    const onSelectedDay = schedules.find((s) => s.next_due_date === selectedIso);
    const mostUrgent = [...schedules]
      .map((s) => ({ s, delta: diffDaysIso(todayIso, s.next_due_date) }))
      .sort((a, b) => a.delta - b.delta)[0]?.s;
    const target = onSelectedDay ?? mostUrgent;

    if (target) {
      startInspection({
        sched_id: target.sched_id,
        eq_id: target.eq_id,
        template_id: target.template_id,
        title: target.title,
        inspection_kind: 'scheduled',
      });
      return;
    }
    setActiveView('inspections');
  };

  const alertCount = overdueAlerts.length;

  return (
    <div className="aero-home-mobile" dir="rtl">
      {/* Header */}
      <header className="aero-header">
        <div className="aero-header-top">
          <button
            type="button"
            className="aero-brand"
            onClick={() => setActiveView('home')}
            aria-label="MECHANIX — חזרה למרכז שליטה"
          >
            MECHANIX
          </button>

          <div className="aero-header-icons">
            <button
              type="button"
              className="aero-icon-btn aero-icon-btn-bell"
              onClick={() => setBellOpen(true)}
              aria-label={`פעמון התראות (${alerts.length})`}
              title="התראות"
            >
              <Bell size={24} strokeWidth={2.2} />
              {alerts.length > 0 && <span className="aero-bell-dot" aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="aero-icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'עבור למצב כהה' : 'עבור למצב בהיר'}
              title={theme === 'light' ? 'עבור למצב כהה' : 'עבור למצב בהיר'}
            >
              {theme === 'light' ? <Moon size={23} strokeWidth={2.2} /> : <Sun size={23} strokeWidth={2.2} />}
            </button>
          </div>
        </div>

        <div className="aero-header-title-row">
          <h1 className="aero-title">מרכז שליטה</h1>

          <button
            type="button"
            className="aero-alert-pill"
            data-clear={alertCount === 0 ? 'true' : undefined}
            onClick={() => setBellOpen(true)}
            aria-label={alertCount > 0 ? `${alertCount} חריגות — פתח התראות` : 'אין חריגות פתוחות'}
          >
            <span>{alertCount > 0 ? `${alertCount} חריגות` : 'ללא חריגות'}</span>
            <span className="aero-alert-dot" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Frosted-Glass Monthly Calendar (~92% width) */}
      <section
        className="aero-glass-card aero-calendar"
        aria-label="לוח טיפולים חודשי"
      >
        <div className="aero-cal-head">
          <button
            type="button"
            className="aero-cal-nav-btn"
            onClick={() => moveMonth(-1)}
            aria-label="חודש קודם"
          >
            <ChevronRight size={22} strokeWidth={2.5} />
          </button>

          <h2 className="aero-cal-title">
            <span>{MONTHS_HE[month]}</span>
            <span className="mono" style={{ fontFamily: 'var(--font-sans)', fontWeight: 800 }}>
              {year}
            </span>
          </h2>

          <button
            type="button"
            className="aero-cal-nav-btn"
            onClick={() => moveMonth(1)}
            aria-label="חודש הבא"
          >
            <ChevronLeft size={22} strokeWidth={2.5} />
          </button>
        </div>

        <div className="aero-cal-weekdays" aria-hidden="true">
          {WEEKDAYS_HE.map((dayName) => (
            <span key={dayName}>{dayName}</span>
          ))}
        </div>

        <div className="aero-cal-grid" role="grid" aria-label={`ימי חודש ${MONTHS_HE[month]} ${year}`}>
          {cells.map((cell) => {
            const status = dayStatusMap.get(cell.iso);
            const isSelected = cell.iso === selectedIso;
            const isToday = cell.iso === todayIso;
            const hasRed = Boolean(status?.overdue);
            const hasBlue = Boolean(status?.scheduled) && !hasRed;
            const labelParts = [`${cell.day} ב${MONTHS_HE[Number(cell.iso.slice(5, 7)) - 1]}`];
            if (isToday) labelParts.push('היום');
            if (hasRed) labelParts.push('בחריגה');
            else if (hasBlue) labelParts.push('טיפול מתוכנן');

            return (
              <button
                key={cell.iso}
                type="button"
                className="aero-day-cell"
                data-outside={cell.outside ? 'true' : undefined}
                data-selected={isSelected ? 'true' : undefined}
                data-today={isToday ? 'true' : undefined}
                aria-label={labelParts.join(', ')}
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedIso(cell.iso);
                  if (cell.outside) {
                    setYear(Number(cell.iso.slice(0, 4)));
                    setMonth(Number(cell.iso.slice(5, 7)) - 1);
                  }
                }}
              >
                <span>{cell.day}</span>
                {!isSelected && (
                  <span className="aero-day-dots" aria-hidden="true">
                    {hasRed && <span className="aero-day-dot aero-day-dot-red" />}
                    {hasBlue && <span className="aero-day-dot aero-day-dot-blue" />}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="aero-cal-divider" aria-hidden="true" />

        <div className="aero-cal-legend">
          <span className="aero-legend-item">
            <span className="aero-legend-dot aero-day-dot-blue" aria-hidden="true" />
            <span>טיפול מתוכנן</span>
          </span>
          <span className="aero-legend-item">
            <span className="aero-legend-dot aero-day-dot-red" aria-hidden="true" />
            <span>בחריגה</span>
          </span>
        </div>
      </section>

      {/* Row 1: Two equal-width frosted-glass stat cards */}
      <div className="aero-row-2">
        <button
          type="button"
          className="aero-glass-card aero-stat-card"
          onClick={() => setActiveView('schedule')}
          aria-label={`טיפולים החודש: ${monthCount}`}
        >
          <span className="aero-stat-top">
            <span className="aero-stat-icon-well" aria-hidden="true">
              <Calendar size={22} strokeWidth={2.2} />
            </span>
            <span className="aero-stat-value">{monthCount}</span>
          </span>
          <span className="aero-stat-label">טיפולים החודש</span>
        </button>

        <button
          type="button"
          className="aero-glass-card aero-stat-card"
          onClick={() => setActiveView('schedule')}
          aria-label={`טיפולים השבוע: ${weekCount}`}
        >
          <span className="aero-stat-top">
            <span className="aero-stat-icon-well" aria-hidden="true">
              <Calendar size={22} strokeWidth={2.2} />
            </span>
            <span className="aero-stat-value">{weekCount}</span>
          </span>
          <span className="aero-stat-label">טיפולים השבוע</span>
        </button>
      </div>

      {/* Row 2: Two equal-width chamfered action buttons */}
      <div className="aero-row-2">
        <button
          type="button"
          className="aero-btn-primary"
          onClick={handleStartInspection}
        >
          <ClipboardCheck size={30} strokeWidth={2.2} aria-hidden="true" />
          <span>התחלת ביקורת</span>
        </button>

        <button
          type="button"
          className="aero-btn-secondary"
          onClick={() => setQrOpen(true)}
        >
          <ScanQrIcon size={30} />
          <span>הפעלת סריקה</span>
        </button>
      </div>
    </div>
  );
};
