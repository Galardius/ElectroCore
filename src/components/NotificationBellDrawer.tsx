import React, { useEffect, useRef } from 'react';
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

  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!bellOpen) return;
    panelRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBellOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bellOpen, setBellOpen]);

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
        aria-label="מרכז התראות וסגירת מעגל"
        tabIndex={-1}
        style={{ width: 'min(480px, 100vw)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '16px 20px',
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Bell size={19} color="var(--led-start)" />
            <div>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>מרכז התראות וסגירת מעגל</h2>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                חריגות נעולות וליקויים פתוחים נשארים פעילים עד השלמת הטיפול ואישור סגירה
              </div>
            </div>
          </div>
          <button className="btn-tactile" onClick={() => setBellOpen(false)} aria-label="סגור">
            <X size={18} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Open Corrective Actions / Defect Alerts (Decision 1) */}
          {openDefectAlerts.length > 0 && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  fontWeight: 700,
                  color: 'var(--status-err-text)',
                  marginBottom: 10,
                  fontSize: '0.9rem',
                }}
              >
                <AlertTriangle size={15} />
                ליקויים פתוחים — טיפול מתקן ({openDefectAlerts.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {openDefectAlerts.map((al) => {
                  const eq = al.eq_id ? getEquipmentById(al.eq_id) : undefined;
                  return (
                    <div
                      key={al.alert_id}
                      className="card-sm"
                      style={{ padding: 14, borderRight: '4px solid var(--status-err)' }}
                    >
                      <div style={{ fontWeight: 700 }}>{al.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        נפתח בתאריך <span className="mono">{al.due_date}</span> · ממתין לטיפול ואישור סגירה
                      </div>
                      {al.eq_id && (
                        <div style={{ marginTop: 9 }}>
                          <button
                            className="btn-tactile"
                            onClick={() => {
                              setBellOpen(false);
                              openEquipment(al.eq_id!);
                            }}
                          >
                            פתח כרטיס ציוד ({eq?.name || al.eq_id})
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
                gap: 7,
                fontWeight: 700,
                color: 'var(--status-err-text)',
                marginBottom: 10,
                fontSize: '0.9rem',
              }}
            >
              <Lock size={15} />
              חריגות נעולות לביצוע ({overdueAlerts.length})
            </div>

            {overdueAlerts.length === 0 ? (
              <div className="recessed" style={{ padding: 14, fontSize: '0.84rem', color: 'var(--status-ok-text)' }}>
                אין חריגות פתוחות! כל הביקורות החתומות מעודכנות בארכיון.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {overdueAlerts.map((al) => {
                  const eq = al.eq_id ? getEquipmentById(al.eq_id) : undefined;
                  const tech = al.assigned_to ? getUserById(al.assigned_to) : undefined;
                  return (
                    <div
                      key={al.alert_id}
                      className="card-sm"
                      style={{ padding: 14, borderRight: '4px solid var(--status-err)' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                        <span className="pill" style={{ color: 'var(--status-err-text)', fontWeight: 700 }}>
                          <Lock size={11} />
                          חריגה של <span className="mono">{Math.abs(al.days_delta)}</span> ימים
                        </span>
                        <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {al.due_date}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, marginTop: 7 }}>{al.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        ציוד:{' '}
                        {al.eq_id && (
                          <button
                            className="entity-link"
                            style={{ fontSize: '0.8rem' }}
                            onClick={() => {
                              setBellOpen(false);
                              openEquipment(al.eq_id!);
                            }}
                          >
                            {eq?.name || al.eq_id}
                          </button>
                        )}{' '}
                        · משובץ: {tech?.name}
                      </div>
                      <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <button className="btn-led" onClick={() => triggerInspection(al.sched_id)}>
                          <ClipboardCheck size={15} />
                          התחל ביקורת ושחרר נעילה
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
            <div style={{ fontWeight: 700, marginBottom: 10, fontSize: '0.9rem' }}>
              ביקורות קרובות (14 הימים הקרובים · {upcomingAlerts.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {upcomingAlerts.map((al) => {
                const eq = al.eq_id ? getEquipmentById(al.eq_id) : undefined;
                return (
                  <div key={al.alert_id} className="card-sm" style={{ padding: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="pill">
                        <span className={`dot ${al.days_delta === 0 ? 'dot-warn' : al.type === 'external' ? 'dot-ext' : 'dot-info'}`} />
                        {al.days_delta === 0 ? 'מתוכנן להיום' : `בעוד ${al.days_delta} ימים`}
                      </span>
                      <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {al.due_date}
                      </span>
                    </div>
                    <div style={{ fontWeight: 600, marginTop: 6 }}>{al.title}</div>
                    {al.eq_id && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3 }}>
                        <button
                          className="entity-link"
                          style={{ fontSize: '0.8rem' }}
                          onClick={() => {
                            setBellOpen(false);
                            openEquipment(al.eq_id!);
                          }}
                        >
                          {eq?.name || al.eq_id}
                        </button>
                      </div>
                    )}
                    <div style={{ marginTop: 9 }}>
                      <button className="btn-tactile" onClick={() => triggerInspection(al.sched_id)}>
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
                  gap: 7,
                  fontWeight: 700,
                  color: 'var(--status-warn-text)',
                  marginBottom: 10,
                  fontSize: '0.9rem',
                }}
              >
                <ShieldAlert size={15} />
                אישורי ספקים (חלון התראה {vendorAlertDays} ימים · {vendorAlerts.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {vendorAlerts.slice(0, 6).map((al) => (
                  <div key={al.alert_id} className="card-sm" style={{ padding: 11 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 600, fontSize: '0.84rem' }}>{al.title}</span>
                      <span className="mono" style={{ fontSize: '0.74rem', color: al.severity === 'vendor_expired' ? 'var(--status-err-text)' : 'var(--status-warn-text)' }}>
                        {al.due_date}
                      </span>
                    </div>
                  </div>
                ))}
                <button
                  className="btn-tactile"
                  onClick={() => {
                    setBellOpen(false);
                    setActiveView('vendors');
                  }}
                >
                  עבור לתיקי ספקים ורגולציה
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
