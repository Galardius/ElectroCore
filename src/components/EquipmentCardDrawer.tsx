import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  FileCheck2,
  Phone,
  QrCode,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import { getRecordResult } from '../domain/inspectionRules';
import {
  canApproveReturnFromDown,
  canCloseCorrectiveAction,
  canReturnFromMaintenance,
  canSetEquipmentDownOrMaintenance,
} from '../domain/permissions';
import { isDialablePhone, toTelHref } from '../domain/phoneUtils';
import { useMechanix } from '../store/MechanixContext';
import type { Equipment, EquipmentStatus } from '../types/domain';

type TabKey = 'specs' | 'schedule' | 'faults' | 'history' | 'contacts';

const STATUS_META: Record<EquipmentStatus, { label: string; dot: string }> = {
  active: { label: 'תקין ופעיל', dot: 'dot-ok' },
  maintenance: { label: 'בטיפול / תחזוקה', dot: 'dot-warn' },
  down: { label: 'מושבת / תקלה', dot: 'dot-err' },
};

const EquipmentCardDrawerInner: React.FC<{ eq: Equipment }> = ({ eq }) => {
  const {
    closeEquipment,
    currentUser,
    getDepartmentById,
    getVendorById,
    getUserById,
    schedules,
    records,
    correctiveActions,
    faults,
    systemModels,
    updateEquipmentStatus,
    returnEquipmentToService,
    closeCorrectiveAction,
    startInspection,
    setActiveView,
  } = useMechanix();

  const panelRef = useRef<HTMLElement | null>(null);
  const [tab, setTab] = useState<TabKey>('specs');
  const [rtsReason, setRtsReason] = useState('');
  const [rtsError, setRtsError] = useState('');
  const [caNotesById, setCaNotesById] = useState<Record<string, string>>({});
  const [caError, setCaError] = useState('');

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeEquipment();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeEquipment]);

  const dept = getDepartmentById(eq.dept_id);
  const linkedVendors = eq.vendor_ids.map((id) => getVendorById(id)).filter(Boolean);
  const linkedSchedules = schedules.filter((s) => s.eq_id === eq.eq_id);
  const linkedRecords = records.filter((r) => r.eq_id === eq.eq_id);
  const openCorrectiveActions = correctiveActions.filter(
    (c) => c.eq_id === eq.eq_id && c.status !== 'closed'
  );
  const linkedFaults = faults.filter((f) => f.eq_ids.includes(eq.eq_id));
  const linkedModel = systemModels.find((m) => m.eq_ids.includes(eq.eq_id));

  const canRts =
    eq.status === 'down'
      ? canApproveReturnFromDown(currentUser.role)
      : eq.status === 'maintenance'
        ? canReturnFromMaintenance(currentUser.role)
        : false;

  const handleStatusChange = (st: EquipmentStatus) => {
    setRtsError('');
    const res = updateEquipmentStatus(eq.eq_id, st);
    if (!res.ok && res.error) {
      setRtsError(res.error);
    }
  };

  const handleReturnToService = () => {
    setRtsError('');
    const res = returnEquipmentToService(eq.eq_id, rtsReason);
    if (!res.ok && res.error) {
      setRtsError(res.error);
    } else {
      setRtsReason('');
    }
  };

  const handleQuickInspection = () => {
    if (linkedSchedules.length === 1) {
      const onlySched = linkedSchedules[0];
      startInspection({
        sched_id: onlySched.sched_id,
        eq_id: eq.eq_id,
        template_id: onlySched.template_id,
        title: onlySched.title,
        inspection_kind: 'scheduled',
      });
      return;
    }
    if (linkedSchedules.length > 1) {
      setTab('schedule');
      return;
    }
    if (!eq.template_id) {
      setRtsError('לציוד זה לא מוגדרת תבנית ביקורת משויכת.');
      return;
    }
    startInspection({
      eq_id: eq.eq_id,
      template_id: eq.template_id,
      title: `ביקורת יזומה — ${eq.name}`,
      inspection_kind: 'ad_hoc',
    });
  };

  return (
    <div className="overlay" onClick={closeEquipment}>
      <aside
        ref={panelRef}
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label={`כרטיס ציוד: ${eq.name}`}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 20px',
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className="pill mono" style={{ fontWeight: 700, color: 'var(--led-text)' }}>
                {eq.eq_id}
              </span>
              {eq.serial && (
                <span className="pill mono">
                  <QrCode size={13} /> {eq.serial}
                </span>
              )}
              <span className="pill">
                <span className={`dot ${STATUS_META[eq.status].dot}`} />
                {STATUS_META[eq.status].label}
              </span>
            </div>
            <h2 style={{ fontSize: '1.22rem', fontWeight: 700 }}>{eq.name}</h2>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 3 }}>
              {eq.category} · {eq.location} {eq.volume ? `· ${eq.volume}` : ''}
            </div>
          </div>
          <button className="btn-tactile" onClick={closeEquipment} aria-label="סגור">
            <X size={18} />
          </button>
        </div>

        {/* Status Quick Switcher + Quick Inspection CTA */}
        <div
          style={{
            padding: '12px 20px',
            background: 'var(--surface-recessed)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: 4 }}>סטטוס תפעולי:</span>
              {(['maintenance', 'down'] as EquipmentStatus[]).map((st) => (
                <button
                  key={st}
                  onClick={() => handleStatusChange(st)}
                  disabled={!canSetEquipmentDownOrMaintenance(currentUser.role)}
                  className="pill"
                  style={{
                    cursor: canSetEquipmentDownOrMaintenance(currentUser.role) ? 'pointer' : 'not-allowed',
                    borderColor: eq.status === st ? 'var(--led-start)' : undefined,
                    fontWeight: eq.status === st ? 700 : 500,
                  }}
                >
                  <span className={`dot ${STATUS_META[st].dot}`} />
                  {STATUS_META[st].label}
                </button>
              ))}
            </div>

            <button className="btn-led" onClick={handleQuickInspection}>
              <ClipboardCheck size={16} />
              {linkedSchedules.length > 1 ? 'בחר משימת ביקורת' : 'התחל ביקורת'}
            </button>
          </div>

          {/* Explicit Return to Service Panel (Decision 3) */}
          {eq.status !== 'active' && (
            <div className="card-sm" style={{ padding: 10, borderRight: '3px solid var(--status-warn)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={14} color="var(--status-warn)" />
                {eq.status === 'down'
                  ? 'החזרה לשירות (Return to Service) — נדרש אישור גורם מוסמך'
                  : 'החזרה לכשירות (Return to Service) — פעולה מפורשת ונפרדת'}
              </div>
              {canRts ? (
                <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                  <input
                    className="input-recessed"
                    style={{ flex: 1, minWidth: 180, padding: '5px 8px', fontSize: '0.78rem' }}
                    placeholder="תיעוד / נימוק להחזרה לשירות..."
                    value={rtsReason}
                    onChange={(e) => setRtsReason(e.target.value)}
                  />
                  <button
                    className="btn-tactile"
                    style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                    onClick={handleReturnToService}
                  >
                    <CheckCircle2 size={14} color="var(--status-ok)" />
                    אשר החזרה לכשירות
                  </button>
                </div>
              ) : (
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  לתפקיד הנוכחי אין הרשאה לאשר החזרה לשירות עבור ציוד בסטטוס זה.
                </div>
              )}
            </div>
          )}

          {rtsError && (
            <div style={{ fontSize: '0.78rem', color: 'var(--status-err-text)', fontWeight: 600 }}>{rtsError}</div>
          )}
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: 4,
            padding: '8px 16px 0',
            borderBottom: '1px solid var(--border)',
            overflowX: 'auto',
            background: 'var(--surface)',
          }}
        >
          {[
            { id: 'specs', label: 'מפרט וטכני' },
            { id: 'schedule', label: `טיפולים (${linkedSchedules.length})` },
            { id: 'faults', label: `תקלות (${linkedFaults.length})` },
            { id: 'history', label: `ארכיון (${linkedRecords.length})` },
            { id: 'contacts', label: 'ספקים ומחלקה' },
          ].map((t) => (
            <button
              key={t.id}
              className={`nav-tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id as TabKey)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Open Corrective Actions Banner inside Drawer */}
          {openCorrectiveActions.length > 0 && (
            <div className="card-sm" style={{ padding: 13, borderRight: '4px solid var(--status-err)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--status-err-text)', marginBottom: 8 }}>
                משימות טיפול מתקן פתוחות ({openCorrectiveActions.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {openCorrectiveActions.map((ca) => (
                  <div key={ca.ca_id} className="recessed" style={{ padding: 10 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{ca.title}</div>
                    <ul style={{ paddingRight: 18, fontSize: '0.78rem', marginTop: 4 }}>
                      {ca.defect_items.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                    {canCloseCorrectiveAction(currentUser.role) && (
                      <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                        <input
                          className="input-recessed"
                          style={{ flex: 1, minWidth: 160, padding: '5px 8px', fontSize: '0.76rem' }}
                          placeholder="תיעוד תיקון לאישור סגירה..."
                          value={caNotesById[ca.ca_id] || ''}
                          onChange={(e) =>
                            setCaNotesById((prev) => ({ ...prev, [ca.ca_id]: e.target.value }))
                          }
                        />
                        <button
                          className="btn-tactile"
                          style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                          onClick={() => {
                            setCaError('');
                            const res = closeCorrectiveAction(ca.ca_id, caNotesById[ca.ca_id] || '');
                            if (!res.ok && res.error) setCaError(res.error);
                          }}
                        >
                          אשר סגירת ליקוי
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {caError && (
                  <div style={{ fontSize: '0.76rem', color: 'var(--status-err-text)', fontWeight: 600 }}>
                    {caError}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'specs' && (
            <>
              {eq.paired_unit && (
                <div className="card-sm" style={{ padding: 13 }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>יחידה משויכת / מצומדת</div>
                  <div style={{ fontWeight: 600, marginTop: 2 }}>{eq.paired_unit}</div>
                </div>
              )}
              {eq.notes && (
                <div className="card-sm" style={{ padding: 13, borderRight: '3px solid var(--led-start)' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>הערות תפעול ורגולציה</div>
                  <div style={{ fontSize: '0.88rem', marginTop: 3 }}>{eq.notes}</div>
                </div>
              )}

              <div className="card-sm" style={{ padding: 14 }}>
                <div style={{ fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Wrench size={16} color="var(--led-start)" />
                  מפרט טיפולים תקופתיים
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {eq.specs.map((sp, i) => (
                    <div key={i} className="recessed" style={{ padding: 11 }}>
                      <span className="pill" style={{ marginBottom: 6 }}>
                        <span
                          className={`dot ${
                            sp.level === 'x' ? 'dot-ext' : sp.level === 'y' ? 'dot-warn' : sp.level === 'q' ? 'dot-info' : 'dot-ok'
                          }`}
                        />
                        {sp.freq}
                      </span>
                      <div style={{ fontSize: '0.86rem', lineHeight: 1.5 }}>{sp.text}</div>
                    </div>
                  ))}
                </div>
              </div>

              {linkedModel && (
                <div className="card-sm" style={{ padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
                      <Cpu size={16} color="var(--led-start)" />
                      מודל הדרכה אינטראקטיבי משויך
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                      {linkedModel.title}
                    </div>
                  </div>
                  <button
                    className="btn-tactile"
                    onClick={() => {
                      closeEquipment();
                      setActiveView('knowledge');
                    }}
                  >
                    פתח סימולטור
                  </button>
                </div>
              )}
            </>
          )}

          {tab === 'schedule' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {linkedSchedules.length === 0 ? (
                <div className="recessed" style={{ padding: 18, textAlign: 'center', color: 'var(--text-muted)' }}>
                  אין טיפולים משויכים כרגע למכשיר זה.
                </div>
              ) : (
                linkedSchedules.map((sch) => {
                  const tech = getUserById(sch.assigned_to);
                  return (
                    <div key={sch.sched_id} className="card-sm" style={{ padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <div style={{ fontWeight: 700 }}>{sch.title}</div>
                        <span className="pill">
                          <span className={`dot ${sch.type === 'external' ? 'dot-ext' : 'dot-info'}`} />
                          {sch.type === 'external' ? 'גורם חוץ' : 'צוות פנימי'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 6, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                        <span>
                          <Calendar size={13} style={{ verticalAlign: 'middle' }} /> יעד הבא:{' '}
                          <strong className="mono">{sch.next_due_date}</strong>
                        </span>
                        <span>תדירות: {sch.frequency}</span>
                        <span>משובץ: {tech?.name || sch.assigned_to}</span>
                      </div>
                      <div style={{ marginTop: 10 }}>
                        <button
                          className="btn-led"
                          style={{ padding: '7px 13px', fontSize: '0.8rem' }}
                          onClick={() =>
                            startInspection({
                              sched_id: sch.sched_id,
                              eq_id: eq.eq_id,
                              template_id: sch.template_id,
                              title: sch.title,
                              inspection_kind: 'scheduled',
                            })
                          }
                        >
                          <ClipboardCheck size={15} />
                          פתח טופס ביקורת
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'faults' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {linkedFaults.length === 0 ? (
                <div className="recessed" style={{ padding: 18, textAlign: 'center', color: 'var(--text-muted)' }}>
                  לא נמצאו קודי תקלה ייעודיים למכשיר זה בספר התקלות.
                </div>
              ) : (
                linkedFaults.map((f) => (
                  <div key={f.fault_id} className="card-sm" style={{ padding: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <AlertTriangle size={16} color="var(--status-warn)" />
                      <span className="mono" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                        {f.code}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                      {f.symptom}
                    </div>
                    <ol style={{ paddingRight: 18, fontSize: '0.83rem', lineHeight: 1.55 }}>
                      {f.steps.map((st, idx) => (
                        <li key={idx}>{st}</li>
                      ))}
                    </ol>
                    {f.parts && f.parts.length > 0 && (
                      <div style={{ marginTop: 8, display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>חלקי חילוף:</span>
                        {f.parts.map((part, pIdx) => (
                          <span key={pIdx} className="pill" style={{ fontSize: '0.72rem' }}>
                            {part}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'history' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {linkedRecords.length === 0 ? (
                <div className="recessed" style={{ padding: 18, textAlign: 'center', color: 'var(--text-muted)' }}>
                  טרם תויקו ביקורות חתומות למכשיר זה.
                </div>
              ) : (
                linkedRecords.map((rec) => {
                  const tech = getUserById(rec.performed_by);
                  const hasIssues = getRecordResult(rec) === 'passed_with_issues';
                  return (
                    <div key={rec.insp_id} className="card-sm" style={{ padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <FileCheck2 size={16} color={hasIssues ? 'var(--status-err)' : 'var(--status-ok)'} />
                          {rec.title}
                        </div>
                        <span className="pill mono">{rec.archive_ref}</span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 5 }}>
                        בוצע ע״י <strong>{tech?.name || rec.performed_by}</strong> בתאריך{' '}
                        <span className="mono">{rec.performed_at}</span> ·{' '}
                        <strong>{hasIssues ? 'בוצעה עם ליקויים' : 'תקין'}</strong> · חתום ומתויק
                      </div>
                      {rec.notes && <div style={{ fontSize: '0.84rem', marginTop: 6 }}>{rec.notes}</div>}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'contacts' && (
            <>
              {dept && (
                <div className="card-sm" style={{ padding: 14 }}>
                  <div style={{ fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Building2 size={16} color="var(--led-start)" />
                    מחלקה מארחת — עדכון בהשבתה
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 600 }}>{dept.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>
                    {dept.head_name} · {dept.head_nurse}
                  </div>
                  <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <a href={`tel:${dept.phone}`} className="btn-led" style={{ textDecoration: 'none', padding: '7px 12px', fontSize: '0.82rem' }}>
                      <Phone size={14} />
                      <span className="mono">{dept.phone}</span> (שלוחה <span className="mono">{dept.ext}</span>)
                    </a>
                  </div>
                </div>
              )}

              <div className="card-sm" style={{ padding: 14 }}>
                <div style={{ fontWeight: 700, marginBottom: 10 }}>ספקים ונותני שירות משויכים</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {linkedVendors.map((v) =>
                    v ? (
                      <div
                        key={v.vendor_id}
                        className="recessed"
                        style={{
                          padding: 11,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600 }}>{v.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{v.role}</div>
                        </div>
                        {isDialablePhone(v.phone) ? (
                          <a
                            href={toTelHref(v.phone)}
                            className="btn-tactile"
                            style={{ textDecoration: 'none', padding: '6px 11px' }}
                          >
                            <Phone size={14} />
                            <span className="mono">{v.phone}</span>
                          </a>
                        ) : (
                          <span className="pill" style={{ fontSize: '0.76rem' }}>
                            {v.phone}
                          </span>
                        )}
                      </div>
                    ) : null
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
};

export const EquipmentCardDrawer: React.FC = () => {
  const { selectedEqId, getEquipmentById } = useMechanix();
  if (!selectedEqId) return null;
  const eq = getEquipmentById(selectedEqId);
  if (!eq) return null;
  return <EquipmentCardDrawerInner key={eq.eq_id} eq={eq} />;
};
