import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Archive, ClipboardCheck, FileCheck2, Search } from 'lucide-react';
import { getRecordResult, resolveEquipmentCandidatesForTemplate } from '../domain/inspectionRules';
import { useMechanix } from '../store/MechanixContext';
import type { InspectionRecord } from '../types/domain';

export const InspectionsView: React.FC = () => {
  const {
    templates,
    records,
    equipment,
    schedules,
    users,
    startInspection,
    openEquipment,
    getEquipmentById,
    getUserById,
  } = useMechanix();

  const [tab, setTab] = useState<'forms' | 'archive'>('archive');
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [techFilter, setTechFilter] = useState<string>('all');
  const [viewingRec, setViewingRec] = useState<InspectionRecord | null>(null);
  const archiveModalRef = useRef<HTMLDivElement | null>(null);
  const [selectedEqByTemplate, setSelectedEqByTemplate] = useState<Record<string, string>>({});
  const [selectedSchedByTemplate, setSelectedSchedByTemplate] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!viewingRec) return;
    archiveModalRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewingRec(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewingRec]);

  const years = useMemo(() => {
    const s = new Set(records.map((r) => r.performed_at.slice(0, 4)));
    return Array.from(s).sort((a, b) => b.localeCompare(a));
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records
      .filter((r) => {
        if (yearFilter !== 'all' && !r.performed_at.startsWith(yearFilter)) return false;
        if (techFilter !== 'all' && r.performed_by !== techFilter) return false;
        if (!q) return true;
        const eq = getEquipmentById(r.eq_id);
        return (
          r.title.toLowerCase().includes(q) ||
          r.archive_ref.toLowerCase().includes(q) ||
          r.notes.toLowerCase().includes(q) ||
          (eq && (eq.name.toLowerCase().includes(q) || eq.location.toLowerCase().includes(q)))
        );
      })
      .sort((a, b) => {
        const dateCmp = b.performed_at.localeCompare(a.performed_at);
        if (dateCmp !== 0) return dateCmp;
        return (b.performed_at_iso || b.insp_id).localeCompare(a.performed_at_iso || a.insp_id);
      });
  }, [records, search, yearFilter, techFilter, getEquipmentById]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header & Switcher */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.16rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileCheck2 size={20} color="var(--led-start)" />
            טפסי ביקורת וארכיון חתום
          </h1>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            חיפוש היסטורי מלא לפי מכונה, שנה וטכנאי מבצע (לדוגמה: ביקורת במטבח מ-2024)
          </div>
        </div>

        <div className="recessed" style={{ padding: 4, display: 'inline-flex', gap: 4 }}>
          <button
            onClick={() => setTab('archive')}
            style={{
              border: 'none',
              borderRadius: 9,
              padding: '7px 14px',
              fontSize: '0.82rem',
              fontWeight: tab === 'archive' ? 700 : 500,
              cursor: 'pointer',
              background: tab === 'archive' ? 'linear-gradient(135deg, var(--led-cta-start), var(--led-cta-end))' : 'transparent',
              color: tab === 'archive' ? '#fff' : 'var(--text-secondary)',
            }}
          >
            ארכיון חתום ({records.length})
          </button>
          <button
            onClick={() => setTab('forms')}
            style={{
              border: 'none',
              borderRadius: 9,
              padding: '7px 14px',
              fontSize: '0.82rem',
              fontWeight: tab === 'forms' ? 700 : 500,
              cursor: 'pointer',
              background: tab === 'forms' ? 'linear-gradient(135deg, var(--led-cta-start), var(--led-cta-end))' : 'transparent',
              color: tab === 'forms' ? '#fff' : 'var(--text-secondary)',
            }}
          >
            טפסים לביצוע ({templates.length})
          </button>
        </div>
      </div>

      {tab === 'archive' ? (
        <>
          {/* Archive Filters */}
          <div className="card" style={{ padding: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 210 }}>
              <Search size={16} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="input-recessed"
                style={{ paddingRight: 36 }}
                placeholder="חפש בארכיון: מטבח, אוטוקלב 11, מס׳ תיוק..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="input-recessed" style={{ width: 130 }} value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
              <option value="all">כל השנים</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  שנת {y}
                </option>
              ))}
            </select>
            <select className="input-recessed" style={{ width: 150 }} value={techFilter} onChange={(e) => setTechFilter(e.target.value)}>
              <option value="all">כל הטכנאים</option>
              {users.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          {/* Archive Table */}
          <div className="card" style={{ padding: 14 }}>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>מס׳ ארכיון</th>
                    <th>תאריך ביצוע</th>
                    <th>שם הביקורת</th>
                    <th>ציוד מקושר</th>
                    <th>בוצע ע״י</th>
                    <th>תוצאת ביקורת</th>
                    <th>סטטוס חתימה</th>
                    <th>צפייה</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                        <div style={{ marginBottom: 8 }}>לא נמצאו ביקורות בארכיון התואמות לסינון הנוכחי.</div>
                        <button
                          type="button"
                          className="btn-tactile"
                          onClick={() => {
                            setSearch('');
                            setYearFilter('all');
                            setTechFilter('all');
                          }}
                        >
                          נקה סינון
                        </button>
                      </td>
                    </tr>
                  ) : filteredRecords.map((rec) => {
                    const eq = getEquipmentById(rec.eq_id);
                    const tech = getUserById(rec.performed_by);
                    const recResult = getRecordResult(rec);
                    const hasIssues = recResult === 'passed_with_issues';
                    return (
                      <tr key={rec.insp_id}>
                        <td className="mono" style={{ fontWeight: 700, color: 'var(--led-text)' }}>
                          {rec.archive_ref}
                        </td>
                        <td className="mono">{rec.performed_at}</td>
                        <td style={{ fontWeight: 600 }}>{rec.title}</td>
                        <td>
                          <button className="entity-link" onClick={() => openEquipment(rec.eq_id)}>
                            {eq?.name || rec.eq_id}
                          </button>
                        </td>
                        <td>{tech?.name || rec.performed_by}</td>
                        <td>
                          <span className="pill">
                            <span className={`dot ${hasIssues ? 'dot-err' : 'dot-ok'}`} />
                            {hasIssues ? 'בוצעה עם ליקויים' : 'תקין'}
                          </span>
                        </td>
                        <td>
                          <span className="pill">
                            <span className="dot dot-info" />
                            חתום ומתויק
                          </span>
                        </td>
                        <td>
                          <button className="btn-tactile" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={() => setViewingRec(rec)}>
                            <Archive size={13} />
                            פתח תיק
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="grid-3">
          {templates.map((tpl) => {
            const candidates = resolveEquipmentCandidatesForTemplate(tpl.template_id, equipment);
            const selectedEqId =
              candidates.length === 1
                ? candidates[0].eq_id
                : selectedEqByTemplate[tpl.template_id] || '';
            const chosenEq = candidates.find((c) => c.eq_id === selectedEqId);

            // Matching scheduled tasks for the explicitly chosen equipment & template
            const matchingSchedules = chosenEq
              ? schedules.filter(
                  (s) => s.eq_id === chosenEq.eq_id && s.template_id === tpl.template_id
                )
              : [];

            // Never auto-link an ad-hoc inspection to a scheduled task without explicit choice
            const chosenSchedId = selectedSchedByTemplate[tpl.template_id] || '';
            const chosenSched = matchingSchedules.find((s) => s.sched_id === chosenSchedId);

            const canStart = Boolean(chosenEq);

            return (
              <div key={tpl.template_id} className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="pill">
                      <span className="dot dot-info" />
                      {tpl.frequency}
                    </span>
                    <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {tpl.items.length} סעיפים
                    </span>
                  </div>
                  <h3 style={{ fontSize: '0.98rem', fontWeight: 700, marginTop: 9 }}>{tpl.title}</h3>

                  {candidates.length === 0 ? (
                    <div
                      className="recessed"
                      style={{
                        marginTop: 8,
                        padding: '8px 10px',
                        fontSize: '0.78rem',
                        color: 'var(--status-err-text)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <AlertCircle size={14} />
                      <span>אין ציוד משויך לתבנית זו — יש לשייך ציוד לפני התחלת ביקורת.</span>
                    </div>
                  ) : candidates.length === 1 ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6 }}>
                      ציוד משויך: <strong>{candidates[0].name}</strong> (<span className="mono">{candidates[0].eq_id}</span>)
                    </div>
                  ) : (
                    <div style={{ marginTop: 8 }}>
                      <label style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                        בחר ציוד לביקורת ({candidates.length} התאמות):
                      </label>
                      <select
                        className="input-recessed"
                        style={{ fontSize: '0.8rem', padding: '6px 8px' }}
                        value={selectedEqId}
                        onChange={(e) => {
                          setSelectedEqByTemplate((prev) => ({
                            ...prev,
                            [tpl.template_id]: e.target.value,
                          }));
                          setSelectedSchedByTemplate((prev) => ({
                            ...prev,
                            [tpl.template_id]: '',
                          }));
                        }}
                      >
                        <option value="">— בחר ציוד —</option>
                        {candidates.map((eq) => (
                          <option key={eq.eq_id} value={eq.eq_id}>
                            {eq.name} ({eq.eq_id})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {chosenEq && matchingSchedules.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                        קישור למשימה מתוזמנת (אופציונלי):
                      </label>
                      <select
                        className="input-recessed"
                        style={{ fontSize: '0.78rem', padding: '5px 8px' }}
                        value={chosenSchedId}
                        onChange={(e) =>
                          setSelectedSchedByTemplate((prev) => ({
                            ...prev,
                            [tpl.template_id]: e.target.value,
                          }))
                        }
                      >
                        <option value="">ביקורת יזומה (ללא קישור למשימה)</option>
                        {matchingSchedules.map((s) => (
                          <option key={s.sched_id} value={s.sched_id}>
                            מתוזמנת: {s.title} ({s.next_due_date})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <button
                  className="btn-led"
                  disabled={!canStart}
                  style={!canStart ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                  onClick={() => {
                    if (!chosenEq) return;
                    startInspection({
                      sched_id: chosenSched?.sched_id,
                      eq_id: chosenEq.eq_id,
                      template_id: tpl.template_id,
                      title: chosenSched?.title || tpl.title,
                      inspection_kind: chosenSched ? 'scheduled' : 'ad_hoc',
                    });
                  }}
                >
                  <ClipboardCheck size={15} />
                  {chosenSched ? 'התחל ביקורת מתוזמנת' : 'התחל ביקורת יזומה'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Archived Record Preview Modal */}
      {viewingRec && (
        <div className="overlay-center printable-modal-root" onClick={() => setViewingRec(null)}>
          <div
            ref={archiveModalRef}
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`תיק ביקורת מארכיון: ${viewingRec.title}`}
            tabIndex={-1}
            style={{ width: 'min(620px, 100%)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="print-only print-doc-banner">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0f172a', paddingBottom: 8, marginBottom: 10 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>המרכז הרפואי ברזילי · מחלקת אחזקה אלקטרו-מכנית</div>
                  <div style={{ fontSize: '0.8rem', color: '#334155' }}>MECHANIX · העתק תיק ביקורת חתום מארכיון</div>
                </div>
                <div className="mono" style={{ fontSize: '0.8rem', textAlign: 'left' }}>
                  <div>{viewingRec.archive_ref}</div>
                  <div>{viewingRec.performed_at}</div>
                </div>
              </div>
            </div>
            <div style={{ padding: '16px 20px', background: 'var(--surface)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--led-text)', fontWeight: 700 }}>
                  {viewingRec.archive_ref}
                </div>
                <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{viewingRec.title}</h3>
              </div>
              <div style={{ display: 'flex', gap: 8 }} className="no-print">
                <button type="button" className="btn-tactile" onClick={() => window.print()} aria-label="הדפס תיק ביקורת A4">
                  הדפס A4
                </button>
                <button type="button" className="btn-tactile" onClick={() => setViewingRec(null)}>
                  סגור
                </button>
              </div>
            </div>
            <div className="modal-body-scroll" style={{ padding: 20, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="pill">
                  <span
                    className={`dot ${
                      getRecordResult(viewingRec) === 'passed_with_issues' ? 'dot-err' : 'dot-ok'
                    }`}
                  />
                  תוצאה:{' '}
                  {getRecordResult(viewingRec) === 'passed_with_issues'
                    ? 'בוצעה עם ליקויים'
                    : 'תקין'}
                </span>
                <span className="pill">
                  <span className="dot dot-info" />
                  סטטוס חתימה: חתום ומתויק
                </span>
                {viewingRec.inspection_kind && (
                  <span className="pill">
                    {viewingRec.inspection_kind === 'scheduled' ? 'ביקורת מתוזמנת' : 'ביקורת יזומה'}
                  </span>
                )}
              </div>

              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                בוצע ע״י <strong>{getUserById(viewingRec.performed_by)?.name}</strong> בתאריך{' '}
                <span className="mono">{viewingRec.performed_at}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {viewingRec.results.map((r, i) => (
                  <div key={i} className="recessed" style={{ padding: '8px 11px', display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: '0.83rem' }}>
                    <div>
                      <span>{r.item}</span>
                      {r.note && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          הערה: {r.note}
                        </div>
                      )}
                    </div>
                    <span className="pill">
                      <span className={`dot ${r.status === 'ok' ? 'dot-ok' : r.status === 'issue' ? 'dot-err' : 'dot-info'}`} />
                      {r.status === 'ok' ? 'תקין' : r.status === 'issue' ? 'ליקוי' : 'לא רלוונטי'}
                    </span>
                  </div>
                ))}
              </div>
              {viewingRec.notes && (
                <div className="card-sm" style={{ padding: 12, fontSize: '0.84rem' }}>
                  <strong>הערות:</strong> {viewingRec.notes}
                </div>
              )}
              {viewingRec.signature_data_url ? (
                <div className="card-sm" style={{ padding: 12 }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>חתימה דיגיטלית שמורה:</div>
                  <img src={viewingRec.signature_data_url} alt="חתימה דיגיטלית" style={{ maxHeight: 90, background: '#fff', borderRadius: 8, padding: 4 }} />
                </div>
              ) : (
                <div className="pill" style={{ alignSelf: 'flex-start' }}>
                  <span className="dot dot-info" />
                  חתום ומתויק בארכיון ההיסטורי
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
