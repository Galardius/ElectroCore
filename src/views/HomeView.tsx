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
import { MetricCard, SegmentedControl } from '../components/ViewControls';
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
    <div className="view-stack overview">
      <div className="overview-heading">
        <h1>מרכז שליטה</h1>
        <time className="mono" dateTime={todayIso}>{todayIso}</time>
      </div>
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
          className="card-sm overview-alert"
          style={{
            padding: '10px 14px',
            borderRight: '3px solid var(--status-err)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={17} color="var(--status-err)" />
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
              {overdueAlerts.length > 0 && `${overdueAlerts.length} חריגות נעולות`}
              {overdueAlerts.length > 0 && openDefectAlerts.length > 0 && ' · '}
              {openDefectAlerts.length > 0 && `${openDefectAlerts.length} ליקויים פתוחים`}
            </div>
          </div>
          <button className="btn-danger" onClick={() => setBellOpen(true)}>
            הצג התראות
          </button>
        </div>
      )}

      {/* Desktop KPI Telemetry Row */}
      <div className="grid-kpi overview-metrics">
        <div className="card availability">
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>זמינות ציוד</div>
            <div className="mono metric-value">
              {activeEqCount}/{equipment.length}<span className="compact-percent"> · {availabilityPct}%</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              {downOrMaint.length === 1 ? 'פריט 1 בטיפול/תקלה' : `${downOrMaint.length} בטיפול/תקלה`}
            </div>
          </div>
          <RadialGauge percent={availabilityPct} size={52} />
        </div>
        <MetricCard
          title="חריגות נעולות"
          value={overdueAlerts.length}
          detail={overdueAlerts.length > 0 ? 'ממתינות לביצוע' : 'הכול בזמן'}
          tone={overdueAlerts.length ? 'err' : 'ok'}
          icon={<Lock size={16} color={overdueAlerts.length > 0 ? 'var(--status-err)' : 'var(--status-ok)'} />}
          onClick={() => setBellOpen(true)}
        />
        <MetricCard
          title="ארכיון ביקורות"
          value={records.length}
          detail="חתומות ומתויקות"
          icon={<FileCheck2 size={16} color="var(--led-start)" />}
          onClick={() => setActiveView('inspections')}
        />
        <MetricCard
          title="ספקים בתוקף"
          value={<>{validVendorsCount}/{vendors.length}</>}
          detail={<>אישורי {todayIso.slice(0, 4)}</>}
          icon={<ShieldCheck size={16} color="var(--status-ok)" />}
          onClick={() => setActiveView('vendors')}
        />
      </div>

      {/* Main Split: Task-Focused Schedule + Equipment Status / Manager Panel */}
      <div className="grid-2 overview-layout">
        {/* Task-Focused Home Panel (Today / Week / Month) */}
        <section className="card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <h2 style={{ fontSize: '1.02rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Calendar size={17} color="var(--led-start)" />
              משימות וטיפולים מתוכננים
            </h2>
            <SegmentedControl label="טווח משימות" value={range} onChange={setRange}
              options={[
                { id: 'today', label: 'היום' },
                { id: 'week', label: 'השבוע' },
                { id: 'month', label: 'החודש' },
              ]}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredTasks.length === 0 ? (
              <div className="recessed" style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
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
                    className="overview-row"
                    style={{
                      padding: '10px 12px',
                      borderRight: isOverdue ? '3px solid var(--status-err)' : t.type === 'external' ? '3px solid var(--status-ext)' : '3px solid var(--led-start)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span className="pill" data-tone={isOverdue ? 'err' : t.delta === 0 ? 'warn' : 'info'}>
                          <span className={`dot ${isOverdue ? 'dot-err' : t.delta === 0 ? 'dot-warn' : t.type === 'external' ? 'dot-ext' : 'dot-info'}`} />
                          {isOverdue ? `חריגה ${Math.abs(t.delta)} ימים` : t.delta === 0 ? 'היום' : `בעוד ${t.delta} ימים`}
                        </span>
                        <span className="pill">{t.type === 'external' ? 'גורם חוץ' : 'פנימי'}</span>
                      </div>
                      <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {t.next_due_date}
                      </span>
                    </div>

                    <div style={{ fontWeight: 700, marginTop: 6, fontSize: '0.9rem' }}>{t.title}</div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                      <button className="entity-link" style={{ fontSize: '0.8rem', padding: 0 }} onClick={() => openEquipment(t.eq_id)}>
                        {eq?.name || t.eq_id}
                      </button>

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
                          className="btn-tactile task-start"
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
        <div className="view-stack">
          {/* Breakdown / Attention Equipment */}
          <section className="card" style={{ padding: 16 }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 7 }}>
              <AlertTriangle size={17} color="var(--status-warn)" />
              בטיפול / תקלה ({downOrMaint.length})
            </h2>
            {downOrMaint.length === 0 ? (
              <div className="recessed" style={{ padding: 12, color: 'var(--status-ok-text)', fontSize: '0.84rem' }}>
                כל הציוד תקין
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {downOrMaint.map((eq) => (
                  <div
                    key={eq.eq_id}
                    className="overview-row"
                    style={{
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span className={`dot ${eq.status === 'down' ? 'dot-err pulse-dot' : 'dot-warn'}`} />
                        <button className="entity-link" style={{ padding: 0 }} onClick={() => openEquipment(eq.eq_id)}>
                          {eq.name}
                        </button>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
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
          <section className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
                <Users size={17} color="var(--led-start)" />
                עומס צוות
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
                    className="overview-person"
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
