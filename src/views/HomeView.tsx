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
  Wrench,
} from 'lucide-react';
import { RadialGauge } from '../components/RadialGauge';
import {
  CircleButton,
  IconWell,
  NeuCard,
  SegmentedPill,
} from '../components/ui/neumorphic';
import { diffDaysIso } from '../domain/clock';
import { canAssignSchedule } from '../domain/permissions';
import { MobileAerospaceHome } from '../components/MobileAerospaceHome';
import { useIsMobileConsole } from '../components/useIsMobileConsole';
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
    mobilePreview,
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

  const isMobileConsole = useIsMobileConsole(mobilePreview);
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

  if (isMobileConsole) {
    return <MobileAerospaceHome />;
  }

  return (
    <div className="view-stack overview">
      <div className="overview-heading">
        <h1>מרכז שליטה</h1>
        <time className="mono" dateTime={todayIso}>{todayIso}</time>
      </div>

      {/* Mobile Quick Field Action Bar */}
      <div className="qr-fab-mobile" style={{ gap: 8, width: '100%', alignItems: 'center' }}>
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
          <Phone size={16} color="var(--led-text)" />
          <span className="mono">4507</span>
        </a>
        <CircleButton
          aria-label="אלפון מחלקות"
          title="אלפון מחלקות"
          onClick={() => setActiveView('departments')}
        >
          <Building2 size={17} />
        </CircleButton>
      </div>

      {/* Overdue Lock & Open Defects Enforcement Banner */}
      {(overdueAlerts.length > 0 || openDefectAlerts.length > 0) && (
        <div
          className="card-sm overview-alert"
          style={{
            padding: '12px 16px',
            borderInlineStart: '4px solid var(--status-err)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Lock size={18} color="var(--status-err)" />
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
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

      {/* Sculpted Hero Dial + 2×2 Telemetry Grid */}
      <div className="overview-hero">
        <NeuCard className="overview-dial-card card">
          <RadialGauge percent={availabilityPct} size={136} label="זמינות" />
          <div className="overview-dial-meta">
            <span className="overview-dial-kicker">זמינות ציוד</span>
            <div className="mono metric-value">
              {activeEqCount}/{equipment.length}
            </div>
            <p className="overview-dial-sub">
              {downOrMaint.length === 0
                ? 'כלל הציוד כשיר ופעיל'
                : downOrMaint.length === 1
                  ? 'פריט 1 בטיפול או תקלה'
                  : `${downOrMaint.length} פריטים בטיפול או תקלה`}
            </p>
            <button
              type="button"
              className="btn-tactile"
              onClick={() => setActiveView('equipment')}
            >
              לכרטיסי ציוד
            </button>
          </div>
        </NeuCard>

        <div className="overview-grid-2x2">
          <NeuCard
            variant="sm"
            radius="md"
            className="overview-tile"
            onClick={() => setBellOpen(true)}
          >
            <div className="overview-tile-top">
              <span className="overview-tile-label">חריגות נעולות</span>
              <IconWell size="md">
                <Lock
                  size={18}
                  color={overdueAlerts.length > 0 ? 'var(--status-err)' : 'var(--status-ok)'}
                />
              </IconWell>
            </div>
            <span
              className="mono metric-value"
              data-tone={overdueAlerts.length ? 'err' : 'ok'}
            >
              {overdueAlerts.length}
            </span>
            <span className="metric-detail">
              {overdueAlerts.length > 0 ? 'ממתינות לביצוע' : 'הכול בזמן'}
            </span>
          </NeuCard>

          <NeuCard
            variant="sm"
            radius="md"
            className="overview-tile"
            onClick={() => setActiveView('inspections')}
          >
            <div className="overview-tile-top">
              <span className="overview-tile-label">ארכיון ביקורות</span>
              <IconWell size="md">
                <FileCheck2 size={18} />
              </IconWell>
            </div>
            <span className="mono metric-value">{records.length}</span>
            <span className="metric-detail">חתומות ומתויקות</span>
          </NeuCard>

          <NeuCard
            variant="sm"
            radius="md"
            className="overview-tile"
            onClick={() => setActiveView('vendors')}
          >
            <div className="overview-tile-top">
              <span className="overview-tile-label">ספקים בתוקף</span>
              <IconWell size="md">
                <ShieldCheck size={18} color="var(--status-ok)" />
              </IconWell>
            </div>
            <span className="mono metric-value">
              {validVendorsCount}/{vendors.length}
            </span>
            <span className="metric-detail">אישורי {todayIso.slice(0, 4)}</span>
          </NeuCard>

          <NeuCard
            variant="sm"
            radius="md"
            className="overview-tile"
            onClick={() => setActiveView('equipment')}
          >
            <div className="overview-tile-top">
              <span className="overview-tile-label">בטיפול / תקלה</span>
              <IconWell size="md">
                <Wrench
                  size={18}
                  color={downOrMaint.length > 0 ? 'var(--status-warn)' : 'var(--status-ok)'}
                />
              </IconWell>
            </div>
            <span
              className="mono metric-value"
              data-tone={downOrMaint.length === 0 ? 'ok' : undefined}
            >
              {downOrMaint.length}
            </span>
            <span className="metric-detail">
              {downOrMaint.length === 0 ? 'כל הציוד תקין' : 'דורשים מעקב'}
            </span>
          </NeuCard>
        </div>
      </div>

      {/* Main Split: Task-Focused Schedule + Equipment Status / Manager Panel */}
      <div className="grid-2 overview-layout">
        {/* Task-Focused Home Panel (Today / Week / Month) */}
        <NeuCard as="section" className="overview-panel card">
          <div className="overview-panel-head">
            <h2 className="overview-panel-title">
              <IconWell size="md">
                <Calendar size={18} />
              </IconWell>
              <span>משימות וטיפולים מתוכננים</span>
            </h2>
            <SegmentedPill<RangeKey>
              className="recessed"
              mode="group"
              aria-label="טווח משימות"
              value={range}
              onChange={setRange}
              options={[
                { value: 'today', label: 'היום' },
                { value: 'week', label: 'השבוע' },
                { value: 'month', label: 'החודש' },
              ]}
            />
          </div>

          <div className="overview-list">
            {filteredTasks.length === 0 ? (
              <div className="recessed overview-empty">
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
                    data-accent={isOverdue ? 'err' : t.type === 'external' ? 'ext' : 'info'}
                  >
                    <div className="overview-row-top">
                      <div className="overview-row-pills">
                        <span className="pill" data-tone={isOverdue ? 'err' : t.delta === 0 ? 'warn' : 'info'}>
                          <span className={`dot ${isOverdue ? 'dot-err' : t.delta === 0 ? 'dot-warn' : t.type === 'external' ? 'dot-ext' : 'dot-info'}`} />
                          {isOverdue ? `חריגה ${Math.abs(t.delta)} ימים` : t.delta === 0 ? 'היום' : `בעוד ${t.delta} ימים`}
                        </span>
                        <span className="pill">{t.type === 'external' ? 'גורם חוץ' : 'פנימי'}</span>
                      </div>
                      <span className="mono overview-row-date">{t.next_due_date}</span>
                    </div>

                    <div className="overview-row-title">{t.title}</div>

                    <div className="overview-row-footer">
                      <button className="entity-link" style={{ fontSize: '0.82rem', padding: 0 }} onClick={() => openEquipment(t.eq_id)}>
                        {eq?.name || t.eq_id}
                      </button>

                      <div className="overview-row-actions">
                        {canAssignSchedule(currentUser.role) ? (
                          <select
                            className="input-recessed"
                            style={{ width: 122, padding: '5px 8px', fontSize: '0.78rem' }}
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
        </NeuCard>

        {/* Secondary Column: Live Breakdown / Maintenance + Team Dispatch */}
        <div className="view-stack">
          <NeuCard as="section" className="overview-panel card">
            <h2 className="overview-panel-title" style={{ marginBottom: 12 }}>
              <IconWell size="md">
                <AlertTriangle size={18} color="var(--status-warn)" />
              </IconWell>
              <span>בטיפול / תקלה ({downOrMaint.length})</span>
            </h2>
            {downOrMaint.length === 0 ? (
              <div className="recessed overview-empty" style={{ color: 'var(--status-ok-text)' }}>
                כל הציוד תקין
              </div>
            ) : (
              <div className="overview-list">
                {downOrMaint.map((eq) => (
                  <div key={eq.eq_id} className="overview-row overview-row-eq">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span className={`dot ${eq.status === 'down' ? 'dot-err pulse-dot' : 'dot-warn'}`} />
                        <button className="entity-link" style={{ padding: 0 }} onClick={() => openEquipment(eq.eq_id)}>
                          {eq.name}
                        </button>
                      </div>
                      <div className="overview-row-note">
                        {eq.location} {eq.notes ? `· ${eq.notes}` : ''}
                      </div>
                    </div>
                    <span className="pill mono">{eq.eq_id}</span>
                  </div>
                ))}
              </div>
            )}
          </NeuCard>

          <NeuCard as="section" className="overview-panel card">
            <div className="overview-panel-head">
              <h2 className="overview-panel-title">
                <IconWell size="md">
                  <Users size={18} />
                </IconWell>
                <span>עומס צוות</span>
              </h2>
              <span className="pill">
                {currentUser.role === 'admin'
                  ? 'מצב מנהל מערכת (שיבוץ פעיל)'
                  : canAssignSchedule(currentUser.role)
                    ? 'מצב מנהל תחום (שיבוץ פעיל)'
                    : `מחובר כ-${currentUser.name}`}
              </span>
            </div>

            <div className="overview-list">
              {users.map((u) => {
                const count = schedules.filter((s) => s.assigned_to === u.user_id).length;
                const doneCount = records.filter((r) => r.performed_by === u.user_id).length;
                return (
                  <div key={u.user_id} className="overview-person">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        className="overview-avatar"
                        data-manager={u.role === 'manager' ? 'true' : undefined}
                      >
                        {u.initial}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{u.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.title}</div>
                      </div>
                    </div>
                    <div className="overview-row-actions">
                      <span className="pill">
                        <strong className="mono">{count}</strong> משובצות
                      </span>
                      <span className="pill">
                        <strong className="mono">{doneCount}</strong> בארכיון
                      </span>
                      <a
                        href={`tel:${u.phone}`}
                        className="neu-circle-btn"
                        style={{ width: 38, height: 38, minWidth: 38, minHeight: 38, textDecoration: 'none' }}
                        aria-label={`התקשר אל ${u.name}`}
                        title={u.phone}
                      >
                        <Phone size={15} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </NeuCard>
        </div>
      </div>
    </div>
  );
};
