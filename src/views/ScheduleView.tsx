import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Calendar, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ClipboardCheck, X } from 'lucide-react';
import { canAssignSchedule, canRescheduleTask } from '../domain/permissions';
import { getUnscheduledEquipmentReport } from '../domain/unscheduledReport';
import { useMechanix } from '../store/MechanixContext';
import type { MaintenanceSchedule, SchedulingPolicy } from '../types/domain';

const DAYS_HE = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
const MONTHS_HE = [
  'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
  'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר',
];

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
  const [drawerError, setDrawerError] = useState('');
  const [showUnscheduled, setShowUnscheduled] = useState(false);

  const unscheduledItems = useMemo(
    () => getUnscheduledEquipmentReport(equipment, schedules),
    [equipment, schedules]
  );

  useEffect(() => {
    if (!selectedTaskId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTaskId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedTaskId]);

  const jumpToToday = () => {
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

  const moveMonth = (delta: number) => {
    const dt = new Date(year, month + delta, 1);
    setYear(dt.getFullYear());
    setMonth(dt.getMonth());
  };

  const openTaskDrawer = (task: MaintenanceSchedule) => {
    setDrawerError('');
    setSelectedTaskId(task.sched_id);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Toolbar */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <Calendar size={20} color="var(--led-start)" />
          <h1 style={{ fontSize: '1.18rem', fontWeight: 700 }}>לוח טיפולים משולב</h1>
          <div style={{ display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <button className="btn-tactile" style={{ padding: '6px 9px' }} onClick={() => moveMonth(-1)} aria-label="חודש קודם">
              <ChevronRight size={16} />
            </button>
            <span style={{ fontWeight: 700, minWidth: 104, textAlign: 'center' }}>
              {MONTHS_HE[month]} <span className="mono">{year}</span>
            </span>
            <button className="btn-tactile" style={{ padding: '6px 9px' }} onClick={() => moveMonth(1)} aria-label="חודש הבא">
              <ChevronLeft size={16} />
            </button>
            <button className="btn-tactile" style={{ padding: '6px 10px', fontSize: '0.78rem' }} onClick={jumpToToday}>
              היום
            </button>
          </div>
        </div>

        <div className="recessed" style={{ padding: 4, display: 'inline-flex', flexWrap: 'wrap', gap: 4, maxWidth: '100%' }}>
          {(
            [
              { id: 'all', label: 'הכל' },
              { id: 'internal', label: 'צוות פנימי' },
              { id: 'external', label: 'גורמי חוץ / תיאום' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              style={{
                border: 'none',
                borderRadius: 9,
                padding: '6px 12px',
                fontSize: '0.8rem',
                fontWeight: filterType === f.id ? 700 : 500,
                cursor: 'pointer',
                background: filterType === f.id ? 'var(--surface)' : 'transparent',
                color: filterType === f.id ? 'var(--led-text)' : 'var(--text-secondary)',
                boxShadow: filterType === f.id ? 'var(--shadow-card-sm)' : 'none',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="card" style={{ padding: 14 }}>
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
            return (
              <div
                key={idx}
                className="cal-cell"
                style={{
                  opacity: cell.day ? 1 : 0.25,
                  borderColor: isToday ? 'var(--led-start)' : undefined,
                }}
              >
                {cell.day && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className={isToday ? 'cal-day-today mono' : 'mono'} style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                      {cell.day}
                    </span>
                    {dayTasks.length > 0 && (
                      <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        {dayTasks.length}
                      </span>
                    )}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {dayTasks.map((t) => {
                    const isOverdue = t.next_due_date < todayIso;
                    return (
                      <button
                        key={t.sched_id}
                        onClick={() => openTaskDrawer(t)}
                        className="pill"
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
                        <span className={`dot ${isOverdue ? 'dot-err' : t.type === 'external' ? 'dot-ext' : 'dot-info'}`} />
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
      </div>

      {/* Full Schedule List Table */}
      <div className="card" style={{ padding: 16 }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>רשימת טיפולים מתוכננים ושיבוץ צוות</h2>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>תאריך יעד</th>
                <th>טיפול</th>
                <th>ציוד מקושר</th>
                <th>סוג</th>
                <th>תדירות</th>
                <th>מדיניות</th>
                <th>אחראי / שיבוץ</th>
                <th>פעולה</th>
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
                      <td className="mono" style={{ fontWeight: 700, color: isOverdue ? 'var(--status-err-text)' : undefined }}>
                        {s.next_due_date}
                      </td>
                      <td style={{ fontWeight: 600 }}>{s.title}</td>
                      <td>
                        <button className="entity-link" onClick={() => openEquipment(s.eq_id)}>
                          {eq?.name || s.eq_id}
                        </button>
                      </td>
                      <td>
                        <span className="pill">
                          <span className={`dot ${s.type === 'external' ? 'dot-ext' : 'dot-info'}`} />
                          {s.type === 'external' ? 'גורם חוץ' : 'פנימי'}
                        </span>
                      </td>
                      <td>{s.frequency}</td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {policy === 'floating' ? 'Floating' : 'Fixed Calendar'}
                      </td>
                      <td>
                        {canAssign ? (
                          <select
                            className="input-recessed"
                            style={{ width: 115, padding: '5px 8px', fontSize: '0.8rem' }}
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
                      <td>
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
        <p className="card-sm no-print" role="alert">
          מעליות (ELV-MAIN) משויכות לתבנית מנופים. נדרשת בדיקת מנהל לפני שימוש בטופס.
        </p>
      )}
      {/* Decision 6: Unscheduled Equipment Completion List for Admin Approval (Read-Only) */}
      {unscheduledItems.length > 0 && (
        <div className="card" style={{ padding: 16 }}>
          <button
            type="button"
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
              <AlertCircle size={18} color="var(--status-warn)" />
              <h2 style={{ fontSize: '0.98rem', fontWeight: 700 }}>
                רשימת השלמות תזמון לאישור מנהל מערכת ({unscheduledItems.length} פריטי ציוד)
              </h2>
              <span className="pill" style={{ fontSize: '0.72rem' }}>
                לעיון בלבד — ללא הפעלה אוטומטית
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
          <aside className="drawer-panel" style={{ width: 'min(420px, 100vw)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '16px 18px', background: 'var(--surface)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700 }}>פרטי טיפול והזזת מועד</h3>
              <button className="btn-tactile" onClick={() => setSelectedTaskId(null)}>
                <X size={17} />
              </button>
            </div>
            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>{selectedTask.title}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                ציוד:{' '}
                <button
                  className="entity-link"
                  onClick={() => {
                    setSelectedTaskId(null);
                    openEquipment(selectedTask.eq_id);
                  }}
                >
                  {getEquipmentById(selectedTask.eq_id)?.name}
                </button>
              </div>
              {selectedTask.notes && (
                <div className="recessed" style={{ padding: 11, fontSize: '0.83rem' }}>
                  {selectedTask.notes}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}>
                  שינוי תאריך יעד:
                </label>
                <input
                  type="date"
                  className="input-recessed mono"
                  value={selectedTask.next_due_date}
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
                  <div style={{ fontSize: '0.76rem', color: 'var(--status-err-text)', marginTop: 5, fontWeight: 600 }}>
                    ביקורת בחריגה נעולה — לא ניתן לדחות תאריך עד חתימה ותיוק בארכיון.
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}>
                  מדיניות תזמון מחזורית:
                </label>
                <select
                  className="input-recessed"
                  disabled={!canReschedule}
                  value={selectedTask.scheduling_policy ?? 'fixed_calendar'}
                  onChange={(e) => {
                    setDrawerError('');
                    const res = setSchedulePolicy(
                      selectedTask.sched_id,
                      e.target.value as SchedulingPolicy
                    );
                    if (!res.ok && res.error) setDrawerError(res.error);
                  }}
                >
                  <option value="fixed_calendar">Fixed Calendar (ברירת מחדל — שומר עוגן שנתי)</option>
                  <option value="floating">Floating (ממועד הביצוע בפועל)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}>
                  שיבוץ טכנאי מבצע:
                </label>
                {canAssign ? (
                  <select
                    className="input-recessed"
                    value={selectedTask.assigned_to}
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
