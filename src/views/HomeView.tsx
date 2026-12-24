import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  ClipboardCheck,
  FileCheck2,
  Lock,
  Phone,
  QrCode,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { RadialGauge } from '../components/RadialGauge';
import { diffDaysIso } from '../domain/clock';
import { canAssignSchedule } from '../domain/permissions';
import { useMechanix } from '../store/MechanixContext';

type RangeKey = 'today' | 'week' | 'month';

export const HomeView: React.FC = () => {
  const {
    todayIso,
    equipment,
    schedules,
    records,
    vendors,
    users,
    currentUser,
    overdueAlerts,
    openDefectAlerts,
    openEquipment,
    startInspection,
    reassignSchedule,
    setActiveView,
    setQrOpen,
    setBellOpen,
    getEquipmentById,
    getUserById,
  } = useMechanix();

  const [range, setRange] = useState<RangeKey>('week');

  const activeEqCount = equipment.filter((e) => e.status === 'active').length;
  const availabilityPct = Math.round((activeEqCount / Math.max(1, equipment.length)) * 100);
  const downOrMaint = equipment.filter((e) => e.status !== 'active');

  const filteredTasks = useMemo(() => {
    const maxDays = range === 'today' ? 0 : range === 'week' ? 7 : 31;
    return schedules
      .map((s) => ({ ...s, delta: diffDaysIso(todayIso, s.next_due_date) }))
      .filter((s) => s.delta <= maxDays)
      .sort((a, b) => a.delta - b.delta);
  }, [schedules, todayIso, range]);

  const validVendorsCount = vendors.filter((v) => v.docs.some((d) => d.expiry_date >= todayIso)).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Mobile Quick Field Action Bar */}
      <div className="qr-fab-mobile" style={{ gap: 8, width: '100%' }}>
        <button className="btn-led" style={{ flex: 1 }} onClick={() => setQrOpen(true)}>
          <QrCode size={17} />
          סריקת תג QR
        </button>
        <a
          href="tel:4507"
          className="btn-tactile"
          style={{ textDecoration: 'none', padding: '9px 13px' }}
          title="טלפון תורן / מוקד 106"
        >
          <Phone size={16} color="var(--led-start)" />
          <span className="mono">4507</span>
        </a>
        <button className="btn-tactile" onClick={() => setActiveView('departments')} title="אלפון מחלקות" aria-label="אלפון מחלקות">
          <Building2 size={16} />
        </button>
      </div>

      {/* Overdue Lock & Open Defects Enforcement Banner */}
      {(overdueAlerts.length > 0 || openDefectAlerts.length > 0) && (
        <div
          className="card-sm"
          style={{
            padding: '13px 16px',
            borderRight: '4px solid var(--status-err)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Lock size={19} color="var(--status-err)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                {overdueAlerts.length > 0 && `קיימות ${overdueAlerts.length} ביקורות בחריגת זמן נעולות`}
                {overdueAlerts.length > 0 && openDefectAlerts.length > 0 && ' · '}
                {openDefectAlerts.length > 0 && `${openDefectAlerts.length} משימות טיפול מתקן פתוחות`}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                חריגות נעולות וליקויים פתוחים אינם נסגרים ידנית ונשארים פעילים עד השלמת הטיפול ואישור סגירה.
              </div>
            </div>
          </div>
          <button className="btn-danger" onClick={() => setBellOpen(true)}>
            פתח התראות נעולות
          </button>
        </div>
      )}

      {/* Desktop KPI Telemetry Row */}
      <div className="grid-kpi">
        <div className="card" style={{ padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>זמינות ציוד ומערכות</div>
            <div className="mono" style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: 4 }}>
              {activeEqCount}/{equipment.length}
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              {downOrMaint.length} פריטים בטיפול/תקלה
            </div>
          </div>
          <RadialGauge percent={availabilityPct} size={64} />
        </div>

        <div
          className="card"
          style={{ padding: 16, cursor: 'pointer' }}
          onClick={() => setBellOpen(true)}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>חריגות נעולות (אכיפה)</span>
            <Lock size={17} color={overdueAlerts.length > 0 ? 'var(--status-err)' : 'var(--status-ok)'} />
          </div>
          <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 6, color: overdueAlerts.length > 0 ? 'var(--status-err-text)' : 'var(--status-ok-text)' }}>
            {overdueAlerts.length}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 2 }}>
            {overdueAlerts.length > 0 ? 'ממתינות לחתימה ותיוק' : 'כל הביקורות סגורות בזמן'}
          </div>
        </div>

        <div
          className="card"
          style={{ padding: 16, cursor: 'pointer' }}
          onClick={() => setActiveView('inspections')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>ביקורות חתומות בארכיון</span>
            <FileCheck2 size={17} color="var(--led-start)" />
          </div>
          <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 6 }}>
            {records.length}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 2 }}>
            תיעוד היסטורי מלא כולל חתימות
          </div>
        </div>

        <div
          className="card"
          style={{ padding: 16, cursor: 'pointer' }}
          onClick={() => setActiveView('vendors')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>תיקי ספקים ורגולציה</span>
            <ShieldCheck size={17} color="var(--status-ok)" />
          </div>
          <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 6 }}>
            {validVendorsCount}/{vendors.length}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 2 }}>
            אישורי ספק מורשה לשנת {todayIso.slice(0, 4)}
          </div>
        </div>
      </div>

      {/* Main Split: Task-Focused Schedule + Equipment Status / Manager Panel */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Task-Focused Home Panel (Today / Week / Month) */}
        <section className="card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
                <Calendar size={18} color="var(--led-start)" />
                משימות וטיפולים מתוכננים
              </h2>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                משולב: צוות אלקטרו-מכניקה פנימי + גורמי חוץ ורגולציה
              </div>
            </div>

            <div className="recessed" style={{ padding: 4, display: 'inline-flex', gap: 4 }}>
              {(
                [
                  { id: 'today', label: 'היום' },
                  { id: 'week', label: 'השבוע' },
                  { id: 'month', label: 'החודש' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRange(r.id)}
                  style={{
                    border: 'none',
                    borderRadius: 9,
                    padding: '6px 12px',
                    fontSize: '0.8rem',
                    fontWeight: range === r.id ? 700 : 500,
                    cursor: 'pointer',
                    background: range === r.id ? 'linear-gradient(135deg, var(--led-cta-start), var(--led-cta-end))' : 'transparent',
                    color: range === r.id ? '#fff' : 'var(--text-secondary)',
                    boxShadow: range === r.id ? 'var(--led-glow)' : 'none',
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredTasks.length === 0 ? (
              <div className="recessed" style={{ padding: 18, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                אין משימות פתוחות לטווח הנבחר.
              </div>
            ) : (
              filteredTasks.map((t) => {
                const eq = getEquipmentById(t.eq_id);
                const tech = getUserById(t.assigned_to);
                const isOverdue = t.delta < 0;
                return (
                  <div
                    key={t.sched_id}
                    className="card-sm"
                    style={{
                      padding: 13,
                      borderRight: isOverdue ? '4px solid var(--status-err)' : t.type === 'external' ? '4px solid var(--status-ext)' : '4px solid var(--led-start)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span className="pill">
                          <span className={`dot ${isOverdue ? 'dot-err' : t.delta === 0 ? 'dot-warn' : t.type === 'external' ? 'dot-ext' : 'dot-info'}`} />
                          {isOverdue ? `חריגה ${Math.abs(t.delta)} ימים` : t.delta === 0 ? 'היום' : `בעוד ${t.delta} ימים`}
                        </span>
                        <span className="pill">{t.type === 'external' ? 'גורם חוץ' : 'צוות פנימי'}</span>
                      </div>
                      <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {t.next_due_date}
                      </span>
                    </div>

                    <div style={{ fontWeight: 700, marginTop: 7, fontSize: '0.93rem' }}>{t.title}</div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        ציוד:{' '}
                        <button className="entity-link" style={{ fontSize: '0.8rem' }} onClick={() => openEquipment(t.eq_id)}>
                          {eq?.name || t.eq_id}
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        {canAssignSchedule(currentUser.role) ? (
                          <select
                            className="input-recessed"
                            style={{ width: 118, padding: '5px 8px', fontSize: '0.78rem' }}
                            value={t.assigned_to}
                            onChange={(e) => reassignSchedule(t.sched_id, e.target.value)}
                            title="שיבוץ טכנאי (מנהל תחום)"
                          >
                            {users.map((u) => (
                              <option key={u.user_id} value={u.user_id}>
                                {u.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="pill">{tech?.name}</span>
                        )}

                        <button
                          className="btn-led"
                          style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                          onClick={() =>
                            startInspection({
                              sched_id: t.sched_id,
                              eq_id: t.eq_id,
                              template_id: t.template_id,
                              title: t.title,
                              inspection_kind: 'scheduled',
                            })
                          }
                        >
                          <ClipboardCheck size={14} />
                          התחל ביקורת
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Column: Live Breakdown / Maintenance + Team Dispatch */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Breakdown / Attention Equipment */}
          <section className="card" style={{ padding: 18 }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
              <AlertTriangle size={18} color="var(--status-warn)" />
              ציוד בתקלה / טיפול פעיל ({downOrMaint.length})
            </h2>
            {downOrMaint.length === 0 ? (
              <div className="recessed" style={{ padding: 14, color: 'var(--status-ok-text)', fontSize: '0.86rem' }}>
                כל המערכות במצב פעיל ותקין.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {downOrMaint.map((eq) => (
                  <div
                    key={eq.eq_id}
                    className="card-sm"
                    style={{
                      padding: 13,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span className={`dot ${eq.status === 'down' ? 'dot-err pulse-dot' : 'dot-warn'}`} />
                        <button className="entity-link" onClick={() => openEquipment(eq.eq_id)}>
                          {eq.name}
                        </button>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3 }}>
                        {eq.location} {eq.notes ? `· ${eq.notes}` : ''}
                      </div>
                    </div>
                    <span className="pill mono">{eq.eq_id}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Team Workload & Manager Dispatch */}
          <section className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
                <Users size={18} color="var(--led-start)" />
                עומס צוות אלקטרו-מכניקה
              </h2>
              <span className="pill">
                {currentUser.role === 'admin' ? 'מצב מנהל מערכת (שיבוץ פעיל)' : canAssignSchedule(currentUser.role) ? 'מצב מנהל תחום (שיבוץ פעיל)' : `מחובר כ-${currentUser.name}`}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {users.map((u) => {
                const count = schedules.filter((s) => s.assigned_to === u.user_id).length;
                const doneCount = records.filter((r) => r.performed_by === u.user_id).length;
                return (
                  <div
                    key={u.user_id}
                    className="recessed"
                    style={{
                      padding: '10px 13px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: u.role === 'manager' ? 'linear-gradient(135deg, var(--led-cta-start), var(--led-cta-end))' : 'var(--surface)',
                          color: u.role === 'manager' ? '#fff' : 'var(--text)',
                          border: '1px solid var(--border)',
                          display: 'grid',
                          placeItems: 'center',
                          fontWeight: 700,
                        }}
                      >
                        {u.initial}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{u.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.title}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <span className="pill">
                        <strong className="mono">{count}</strong> משובצות
                      </span>
                      <span className="pill">
                        <strong className="mono">{doneCount}</strong> בארכיון
                      </span>
                      <a href={`tel:${u.phone}`} className="btn-tactile" style={{ padding: '5px 8px', textDecoration: 'none' }} title={u.phone}>
                        <Phone size={13} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
