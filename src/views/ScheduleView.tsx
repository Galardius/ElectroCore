import React, { useMemo, useState } from 'react';
import { useDialogPanel } from '../components/useDialogPanel';
import { AlertCircle, Calendar, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ClipboardCheck, X } from 'lucide-react';
import { Notice, SegmentedControl } from '../components/ViewControls';
import { CircleButton } from '../components/ui/neumorphic';
import { canAssignSchedule, canRescheduleTask } from '../domain/permissions';
import { getUnscheduledEquipmentReport } from '../domain/unscheduledReport';
import { useMechanix } from '../store/MechanixContext';
import type { MaintenanceSchedule, SchedulingPolicy } from '../types/domain';

const DAYS_HE = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
const MONTHS_HE = [
  'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
  'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר',
];

const getTaskTone = (task: MaintenanceSchedule, todayIso: string) => {
  if (task.next_due_date < todayIso) return 'dot-err';
  if (task.type === 'external') return 'dot-ext';
  if (task.frequency === 'חודשי') return 'dot-monthly';
  if (task.frequency === 'רבעוני') return 'dot-quarterly';
  return 'dot-yearly';
};

export const ScheduleView: React.FC = () => {
  const {
    todayIso,
    equipment,
    schedules,
    users,
    currentUser,
    getEquipmentById,
    getUserById,
    openEquipment,
    startInspection,
    reassignSchedule,
    rescheduleTask,
    setSchedulePolicy,
  } = useMechanix();

  const [year, setYear] = useState(() => Number(todayIso.slice(0, 4)));
  const [month, setMonth] = useState(() => Number(todayIso.slice(5, 7)) - 1);
  const [filterType, setFilterType] = useState<'all' | 'internal' | 'external'>('all');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const [drawerError, setDrawerError] = useState('');
  const [showUnscheduled, setShowUnscheduled] = useState(false);

  const unscheduledItems = useMemo(
    () => getUnscheduledEquipmentReport(equipment, schedules),
    [equipment, schedules]
  );

  const panelRef = useDialogPanel<HTMLElement>(Boolean(selectedTaskId), () => setSelectedTaskId(null));

  const jumpToToday = () => {
    setPickedDay(todayIso);
    setYear(Number(todayIso.slice(0, 4)));
    setMonth(Number(todayIso.slice(5, 7)) - 1);
  };

  const selectedTask: MaintenanceSchedule | null = useMemo(
    () => (selectedTaskId ? schedules.find((s) => s.sched_id === selectedTaskId) ?? null : null),
    [schedules, selectedTaskId]
  );

  const canAssign = canAssignSchedule(currentUser.role);
  const canReschedule = canRescheduleTask(currentUser.role);

  const visibleSchedules = useMemo(
    () => schedules.filter((s) => filterType === 'all' || s.type === filterType),
    [schedules, filterType]
  );

  // Build 35/42 calendar cells for selected month
  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const arr: { iso: string | null; day: number | null }[] = [];
    for (let i = 0; i < firstDay; i++) arr.push({ iso: null, day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      arr.push({ iso, day: d });
    }
    while (arr.length % 7 !== 0) arr.push({ iso: null, day: null });
    return arr;
  }, [year, month]);

  const monthDays = cells.flatMap(({ iso }) => iso ? [iso] : []);
  const currentDay = pickedDay && monthDays.includes(pickedDay) ? pickedDay
    : monthDays.includes(todayIso) ? todayIso
    : monthDays.find((iso) => visibleSchedules.some((task) => task.next_due_date === iso)) ?? monthDays[0];
  const dailyTasks = visibleSchedules.filter((task) => task.next_due_date === currentDay);

  const moveMonth = (delta: number) => {
    setPickedDay(null);
    const dt = new Date(year, month + delta, 1);
    setYear(dt.getFullYear());
    setMonth(dt.getMonth());
  };

  const monthTaskCount = visibleSchedules.filter((task) =>
    monthDays.includes(task.next_due_date)
  ).length;
  const overdueTaskCount = visibleSchedules.filter((task) =>
    task.next_due_date < todayIso
  ).length;
  const todayTaskCount = visibleSchedules.filter((task) =>
    task.next_due_date === todayIso
  ).length;
  const externalTaskCount = visibleSchedules.filter((task) =>
    task.type === 'external'
  ).length;

  const openTaskDrawer = (task: MaintenanceSchedule) => {
    setDrawerError('');
    setSelectedTaskId(task.sched_id);
  };

  return (
    <div className="view-stack">
      {/* Toolbar */}
      <div className="schedule-heading">
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <Calendar size={20} color="var(--led-text)" />
          <h1>לוח טיפולים משולב</h1>
          <div style={{ display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <CircleButton onClick={() => moveMonth(-1)} aria-label="חודש קודם">
              <ChevronRight size={17} />
            </CircleButton>
            <span style={{ fontWeight: 700, minWidth: 104, textAlign: 'center' }}>
              {MONTHS_HE[month]} <span className="mono">{year}</span>
            </span>
            <CircleButton onClick={() => moveMonth(1)} aria-label="חודש הבא">
              <ChevronLeft size={17} />
            </CircleButton>
            <button className="btn-tactile" style={{ padding: '8px 14px', fontSize: '0.8rem' }} onClick={jumpToToday}>
              היום
            </button>
          </div>
        </div>
        <SegmentedControl label="גורם מבצע" value={filterType} onChange={setFilterType}
          options={[
            { id: 'all', label: 'הכל' },
            { id: 'internal', label: 'פנימי' },
            { id: 'external', label: 'גורם חוץ' },
          ]}
        />
      </div>

      <section className="schedule-summary" aria-label="סיכום לוח טיפולים">
        <div className="schedule-summary-item" data-tone="info">
          <span>טיפולים בחודש</span>
          <strong>{monthTaskCount}</strong>
        </div>
        <div className="schedule-summary-item" data-tone="err">
          <span>באיחור</span>
          <strong>{overdueTaskCount}</strong>
        </div>
        <div className="schedule-summary-item" data-tone="info">
          <span>ליום הנוכחי</span>
          <strong>{todayTaskCount}</strong>
        </div>
        <div className="schedule-summary-item" data-tone="external">
          <span>גורמי חוץ</span>
          <strong>{externalTaskCount}</strong>
        </div>
      </section>

      {/* Calendar Grid */}
      <div className="card month-panel">
        <div className="cal-grid" style={{ marginBottom: 8 }}>
          {DAYS_HE.map((d) => (
            <div key={d} style={{ textAlign: 'center', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              {d}
            </div>
          ))}
        </div>
        <div className="cal-grid">
          {cells.map((cell, idx) => {
            const dayTasks = cell.iso ? visibleSchedules.filter((s) => s.next_due_date === cell.iso) : [];
            const isToday = cell.iso === todayIso;
            const dayIso = cell.iso;
            const markers = Array.from(new Set(dayTasks.map((task) => getTaskTone(task, todayIso))));
            return (
              <div
                key={idx}
                className="cal-cell"
                style={{
                  opacity: cell.day ? 1 : 0.25,
                  borderColor: isToday ? 'var(--led-start)' : undefined,
                }}
              >
                {dayIso && (
                  <button type="button" className="month-day" aria-pressed={dayIso === currentDay}
                    aria-current={isToday ? 'date' : undefined}
                    aria-label={dayIso + ' · מספר טיפולים ' + dayTasks.length}
                    onClick={() => setPickedDay(dayIso)}>
                    {cell.day}
                    <span aria-hidden="true">
                      {markers.map((tone) => <span key={tone} className={'dot ' + tone} />)}
                    </span>
                  </button>
                )}
                {cell.day && (
                  <div className="calendar-desktop calendar-number">
                    <span className={isToday ? 'cal-day-today mono' : 'mono'} style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                      {cell.day}
                    </span>
                    {dayTasks.length > 1 && (
                      <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        {dayTasks.length}
                      </span>
                    )}
                  </div>
                )}
                <div className="calendar-desktop">
                  {dayTasks.map((t) => {
                    return (
                      <button
                        key={t.sched_id}
                        onClick={() => openTaskDrawer(t)}
                        className="pill schedule-task"
                        data-frequency={t.frequency}
                        data-external={t.type === 'external' ? 'true' : 'false'}
                        data-overdue={t.next_due_date < todayIso ? 'true' : 'false'}
                        style={{
                          width: '100%',
                          justifyContent: 'flex-start',
                          cursor: 'pointer',
                          padding: '3px 7px',
                          fontSize: '0.7rem',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                        title={t.title}
                      >
                        <span className={`dot ${getTaskTone(t, todayIso)}`} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {getEquipmentById(t.eq_id)?.group || t.eq_id}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="month-key">
          <span><i className="dot dot-info" />פנימי</span>
          <span><i className="dot dot-ext" />חיצוני</span>
          <span><i className="dot dot-err" />באיחור</span>
        </div>
      </div>

      <section className="card day-agenda" aria-label="טיפולים ליום הנבחר">
        <h2 aria-live="polite">טיפולים ליום <bdi className="mono">{currentDay}</bdi> ({dailyTasks.length})</h2>
        {dailyTasks.length === 0 && <p>אין טיפולים ליום זה בסינון הנוכחי.</p>}
        {dailyTasks.map((task) => (
          <button
            key={task.sched_id}
            type="button"
            className="schedule-task"
            data-frequency={task.frequency}
            data-external={task.type === 'external' ? 'true' : 'false'}
            data-overdue={task.next_due_date < todayIso ? 'true' : 'false'}
            onClick={() => openTaskDrawer(task)}
          >
            <span>
              <strong>{task.title}</strong>
              <span>{getEquipmentById(task.eq_id)?.name || task.eq_id}</span>
              <small>{task.next_due_date < todayIso ? 'באיחור · ' : ''}{task.type === 'external' ? 'גורם חוץ' : 'צוות פנימי'}</small>
            </span>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
        ))}
      </section>

      {/* Full Schedule List Table */}
      <div className="card records-panel">
        <h2 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: 10 }}>טיפולים מתוכננים</h2>
        <div className="data-table-wrap">
          <table className="data-table" aria-label="טיפולים מתוכננים">
            <thead>
              <tr>
                <th scope="col">תאריך יעד</th>
                <th scope="col">טיפול</th>
                <th scope="col">ציוד מקושר</th>
                <th scope="col">סוג</th>
                <th scope="col">תדירות</th>
                <th scope="col">מדיניות</th>
                <th scope="col">אחראי</th>
                <th scope="col">פעולה</th>
              </tr>
            </thead>
            <tbody>
              {[...visibleSchedules]
                .sort((a, b) => a.next_due_date.localeCompare(b.next_due_date))
                .map((s) => {
                  const eq = getEquipmentById(s.eq_id);
                  const isOverdue = s.next_due_date < todayIso;
                  const policy = s.scheduling_policy ?? 'fixed_calendar';
                  return (
                    <tr key={s.sched_id}>
                      <td data-label="תאריך יעד" className="mono" style={{ fontWeight: 700, color: isOverdue ? 'var(--status-err-text)' : undefined }}>
                        {s.next_due_date}
                      </td>
                      <td data-label="טיפול" style={{ fontWeight: 600 }}>{s.title}</td>
                      <td data-label="ציוד מקושר">
                        <button className="entity-link" onClick={() => openEquipment(s.eq_id)}>
                          {eq?.name || s.eq_id}
                        </button>
                      </td>
                      <td data-label="סוג">
                        <span className="pill external-pill" data-external={s.type === 'external' ? 'true' : 'false'}>
                          <span className={`dot ${s.type === 'external' ? 'dot-ext' : 'dot-info'}`} />
                          {s.type === 'external' ? 'גורם חוץ' : 'פנימי'}
                        </span>
                      </td>
                      <td data-label="תדירות">
                        <span className="pill frequency-pill" data-frequency={s.frequency}>
                          {s.frequency}
                        </span>
                      </td>
                      <td data-label="מדיניות" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {policy === 'floating' ? 'משתנה' : 'קבועה'}
                      </td>
                      <td data-label="אחראי / שיבוץ">
                        {canAssign ? (
                          <select
                            className="input-recessed"
                            style={{ width: 115, padding: '5px 8px', fontSize: '0.8rem' }}
                            aria-label={'שיבוץ עבור ' + s.title}
                            value={s.assigned_to}
                            onChange={(e) => reassignSchedule(s.sched_id, e.target.value)}
                          >
                            {users.map((u) => (
                              <option key={u.user_id} value={u.user_id}>
                                {u.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          getUserById(s.assigned_to)?.name
                        )}
                      </td>
                      <td data-label="פעולה">
                        <button
                          className="btn-tactile"
                          style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                          onClick={() =>
                            startInspection({
                              sched_id: s.sched_id,
                              eq_id: s.eq_id,
                              template_id: s.template_id,
                              title: s.title,
                              inspection_kind: 'scheduled',
                            })
                          }
                        >
                          <ClipboardCheck size={14} />
                          התחל
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {schedules.some((task) => task.eq_id === 'ELV-MAIN' && task.template_id === 'hoists') && (
        <Notice>
          מעליות (ELV-MAIN) משויכות לתבנית מנופים. נדרשת בדיקת מנהל לפני שימוש בטופס.
        </Notice>
      )}
      {/* Decision 6: Unscheduled Equipment Completion List for Admin Approval (Read-Only) */}
      {unscheduledItems.length > 0 && (
        <div className="card" style={{ padding: 16 }}>
          <button
            type="button"
            aria-expanded={showUnscheduled}
            onClick={() => setShowUnscheduled((v) => !v)}
            style={{
              width: '100%',
              background: 'none',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              cursor: 'pointer',
              textAlign: 'right',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <AlertCircle size={17} color="var(--status-warn)" />
              <h2 style={{ fontSize: '0.94rem', fontWeight: 700 }}>
                השלמות תזמון לאישור מנהל ({unscheduledItems.length})
              </h2>
              <span className="pill" style={{ fontSize: '0.72rem' }}>
                לקריאה בלבד
              </span>
            </div>
            {showUnscheduled ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>

          {showUnscheduled && (
            <div className="data-table-wrap" style={{ marginTop: 12 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>מזהה</th>
                    <th>שם הציוד</th>
                    <th>קטגוריה</th>
                    <th>תבנית משויכת</th>
                    <th>הערה לאישור מנהל</th>
                  </tr>
                </thead>
                <tbody>
                  {unscheduledItems.map((item) => (
                    <tr key={item.eq_id}>
                      <td>
                        <button className="entity-link mono" onClick={() => openEquipment(item.eq_id)}>
                          {item.eq_id}
                        </button>
                      </td>
                      <td style={{ fontWeight: 600 }}>{item.name}</td>
                      <td>{item.category}</td>
                      <td className="mono" style={{ fontSize: '0.78rem' }}>
                        {item.template_id || '—'}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {item.admin_note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Task Detail & Reschedule Drawer */}
      {selectedTask && (
        <div className="overlay" onClick={() => setSelectedTaskId(null)}>
          <aside ref={panelRef} role="dialog" aria-modal="true" tabIndex={-1}
            aria-label="פרטי טיפול" className="drawer-panel task-drawer" style={{ width: 'min(420px, 100vw)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '12px 16px', background: 'var(--surface)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>פרטי טיפול</h3>
              <button className="btn-tactile" aria-label="סגור" onClick={() => setSelectedTaskId(null)}>
                <X size={17} />
              </button>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{selectedTask.title}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                <button
                  className="entity-link"
                  style={{ padding: 0 }}
                  onClick={() => {
                    setSelectedTaskId(null);
                    openEquipment(selectedTask.eq_id);
                  }}
                >
                  {getEquipmentById(selectedTask.eq_id)?.name}
                </button>
              </div>
              {selectedTask.notes && (
                <div className="recessed" style={{ padding: 10, fontSize: '0.82rem' }}>
                  {selectedTask.notes}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 5 }}>
                  תאריך יעד
                </label>
                <input
                  type="date"
                  className="input-recessed mono"
                  aria-label="שינוי תאריך יעד" value={selectedTask.next_due_date}
                  min={todayIso}
                  disabled={!canReschedule || selectedTask.next_due_date < todayIso}
                  title={
                    selectedTask.next_due_date < todayIso
                      ? 'ביקורת בחריגה נעולה — לא ניתן לדחות מועד'
                      : !canReschedule
                        ? 'רק מנהל תחום או מנהל מערכת רשאי לשנות מועד'
                        : undefined
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    setDrawerError('');
                    const res = rescheduleTask(selectedTask.sched_id, val);
                    if (!res.ok && res.error) {
                      setDrawerError(res.error);
                    }
                  }}
                />
                {selectedTask.next_due_date < todayIso && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--status-err-text)', marginTop: 4, fontWeight: 600 }}>
                    בחריגה נעולה — לא ניתן לדחות מועד
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 5 }}>
                  מדיניות תזמון
                </label>
                <select
                  className="input-recessed"
                  disabled={!canReschedule}
                  aria-label="מדיניות תזמון מחזורית" value={selectedTask.scheduling_policy ?? 'fixed_calendar'}
                  onChange={(e) => {
                    setDrawerError('');
                    const res = setSchedulePolicy(
                      selectedTask.sched_id,
                      e.target.value as SchedulingPolicy
                    );
                    if (!res.ok && res.error) setDrawerError(res.error);
                  }}
                >
                  <option value="fixed_calendar">קבועה (Fixed Calendar)</option>
                  <option value="floating">משתנה (Floating)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 5 }}>
                  אחראי
                </label>
                {canAssign ? (
                  <select
                    className="input-recessed"
                    aria-label="שיבוץ טכנאי מבצע" value={selectedTask.assigned_to}
                    onChange={(e) => {
                      setDrawerError('');
                      const res = reassignSchedule(selectedTask.sched_id, e.target.value);
                      if (!res.ok && res.error) setDrawerError(res.error);
                    }}
                  >
                    {users.map((u) => (
                      <option key={u.user_id} value={u.user_id}>
                        {u.name} ({u.title})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="recessed" style={{ padding: '8px 10px', fontSize: '0.84rem' }}>
                    {getUserById(selectedTask.assigned_to)?.name || selectedTask.assigned_to}
                  </div>
                )}
              </div>

              {drawerError && (
                <div style={{ fontSize: '0.78rem', color: 'var(--status-err-text)', fontWeight: 600 }}>
                  {drawerError}
                </div>
              )}

              <button
                className="btn-led"
                onClick={() => {
                  const t = selectedTask;
                  setSelectedTaskId(null);
                  startInspection({
                    sched_id: t.sched_id,
                    eq_id: t.eq_id,
                    template_id: t.template_id,
                    title: t.title,
                    inspection_kind: 'scheduled',
                  });
                }}
              >
                <ClipboardCheck size={16} />
                התחל ביקורת עכשיו
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
