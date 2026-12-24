import React from 'react';
import { useDialogPanel } from './useDialogPanel';
import { AlertTriangle, Bell, ClipboardCheck, Lock, ShieldAlert, X } from 'lucide-react';
import { useMechanix } from '../store/MechanixContext';

export const NotificationBellDrawer: React.FC = () => {
  const {
    bellOpen,
    setBellOpen,
    overdueAlerts,
    openDefectAlerts,
    upcomingAlerts,
    vendorAlerts,
    vendorAlertDays,
    getEquipmentById,
    getUserById,
    schedules,
    startInspection,
    openEquipment,
    setActiveView,
  } = useMechanix();


  const panelRef = useDialogPanel<HTMLElement>(bellOpen, () => setBellOpen(false));

  if (!bellOpen) return null;

  const triggerInspection = (schedId?: string) => {
    if (!schedId) return;
    const sch = schedules.find((s) => s.sched_id === schedId);
    if (!sch) return;
    startInspection({
      sched_id: sch.sched_id,
      eq_id: sch.eq_id,
      template_id: sch.template_id,
      title: sch.title,
      inspection_kind: 'scheduled',
    });
  };

  return (
    <div className="overlay" onClick={() => setBellOpen(false)}>
      <aside
        ref={panelRef}
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label="התראות"
        tabIndex={-1}
        style={{ width: 'min(440px, 100vw)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '12px 16px',
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bell size={18} color="var(--led-start)" />
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>התראות</h2>
          </div>
          <button className="btn-tactile" onClick={() => setBellOpen(false)} aria-label="סגור">
            <X size={18} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Open Corrective Actions / Defect Alerts (Decision 1) */}
          {openDefectAlerts.length > 0 && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 700,
                  color: 'var(--status-err-text)',
                  marginBottom: 8,
                  fontSize: '0.86rem',
                }}
              >
                <AlertTriangle size={14} />
                ליקויים פתוחים ({openDefectAlerts.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {openDefectAlerts.map((al) => {
                  const eq = al.eq_id ? getEquipmentById(al.eq_id) : undefined;
                  return (
                    <div
                      key={al.alert_id}
                      className="card-sm"
                      style={{ padding: '10px 12px', borderRight: '3px solid var(--status-err)' }}
                    >
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{al.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 3 }}>
                        נפתח <span className="mono">{al.due_date}</span>
                      </div>
                      {al.eq_id && (
                        <div style={{ marginTop: 8 }}>
                          <button
                            className="btn-tactile"
                            style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                            onClick={() => {
                              setBellOpen(false);
                              openEquipment(al.eq_id!);
                            }}
                          >
                            {eq?.name || al.eq_id}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Overdue Locked Section */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontWeight: 700,
                color: 'var(--status-err-text)',
                marginBottom: 8,
                fontSize: '0.86rem',
              }}
            >
              <Lock size={14} />
              חריגות נעולות ({overdueAlerts.length})
            </div>

            {overdueAlerts.length === 0 ? (
              <div className="recessed" style={{ padding: 12, fontSize: '0.82rem', color: 'var(--status-ok-text)' }}>
                אין חריגות פתוחות
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {overdueAlerts.map((al) => {
                  const eq = al.eq_id ? getEquipmentById(al.eq_id) : undefined;
                  const tech = al.assigned_to ? getUserById(al.assigned_to) : undefined;
                  return (
                    <div
                      key={al.alert_id}
                      className="card-sm"
                      style={{ padding: '10px 12px', borderRight: '3px solid var(--status-err)' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                        <span className="pill" data-tone="err">
                          <Lock size={11} />
                          <span className="mono">{Math.abs(al.days_delta)}</span> ימי חריגה
                        </span>
                        <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {al.due_date}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600, marginTop: 6, fontSize: '0.88rem' }}>{al.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 3 }}>
                        {al.eq_id && (
                          <button
                            className="entity-link"
                            style={{ fontSize: '0.78rem', padding: 0 }}
                            onClick={() => {
                              setBellOpen(false);
                              openEquipment(al.eq_id!);
                            }}
                          >
                            {eq?.name || al.eq_id}
                          </button>
                        )}
                        {tech?.name ? ` · ${tech.name}` : ''}
                      </div>
                      <div style={{ marginTop: 8 }}>
                        <button className="btn-led" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => triggerInspection(al.sched_id)}>
                          <ClipboardCheck size={14} />
                          התחל ביקורת
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Section */}
          <div>
            <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.86rem' }}>
              ביקורות קרובות ({upcomingAlerts.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {upcomingAlerts.map((al) => {
                const eq = al.eq_id ? getEquipmentById(al.eq_id) : undefined;
                return (
                  <div key={al.alert_id} className="card-sm" style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="pill">
                        <span className={`dot ${al.days_delta === 0 ? 'dot-warn' : al.type === 'external' ? 'dot-ext' : 'dot-info'}`} />
                        {al.days_delta === 0 ? 'היום' : `בעוד ${al.days_delta} ימים`}
                      </span>
                      <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {al.due_date}
                      </span>
                    </div>
                    <div style={{ fontWeight: 600, marginTop: 5, fontSize: '0.88rem' }}>{al.title}</div>
                    {al.eq_id && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        <button
                          className="entity-link"
                          style={{ fontSize: '0.78rem', padding: 0 }}
                          onClick={() => {
                            setBellOpen(false);
                            openEquipment(al.eq_id!);
                          }}
                        >
                          {eq?.name || al.eq_id}
                        </button>
                      </div>
                    )}
                    <div style={{ marginTop: 8 }}>
                      <button className="btn-tactile" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={() => triggerInspection(al.sched_id)}>
                        <ClipboardCheck size={14} />
                        התחל ביקורת
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Vendor Compliance Alerts (45-day window, Decision 8) */}
          {vendorAlerts.length > 0 && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 700,
                  color: 'var(--status-warn-text)',
                  marginBottom: 8,
                  fontSize: '0.86rem',
                }}
                title={`חלון התראה: ${vendorAlertDays} ימים`}
              >
                <ShieldAlert size={14} />
                אישורי ספקים ({vendorAlerts.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {vendorAlerts.slice(0, 6).map((al) => (
                  <div key={al.alert_id} className="card-sm" style={{ padding: '8px 11px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 500, fontSize: '0.82rem' }}>{al.title}</span>
                      <span className="mono" style={{ fontSize: '0.74rem', color: al.severity === 'vendor_expired' ? 'var(--status-err-text)' : 'var(--status-warn-text)', whiteSpace: 'nowrap' }}>
                        {al.due_date}
                      </span>
                    </div>
                  </div>
                ))}
                <button
                  className="btn-tactile"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={() => {
                    setBellOpen(false);
                    setActiveView('vendors');
                  }}
                >
                  תיקי ספקים
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
